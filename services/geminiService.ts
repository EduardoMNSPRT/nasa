
import { GoogleGenAI, Type } from "@google/genai";
import { WeatherData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const weatherSchema = {
  type: Type.OBJECT,
  properties: {
    verdict: {
      type: Type.STRING,
      description: "A very short, definitive verdict like 'Rain Likely', 'Sunny Skies', 'Mix of Sun and Clouds'."
    },
    summary: {
      type: Type.STRING,
      description: "A friendly, one-paragraph summary of the weather for the day, suitable for a parade planner. Mention key factors."
    },
    probabilityOfPrecipitation: {
      type: Type.NUMBER,
      description: "The probability of precipitation as a percentage (0-100)."
    },
    temperature: {
      type: Type.OBJECT,
      properties: {
        day: { type: Type.NUMBER, description: "The expected daytime high temperature in Celsius." },
        night: { type: Type.NUMBER, description: "The expected nighttime low temperature in Celsius." }
      },
      required: ['day', 'night']
    },
    wind: {
      type: Type.OBJECT,
      properties: {
        speed: { type: Type.NUMBER, description: "The average wind speed in km/h." },
        direction: { type: Type.STRING, description: "The cardinal wind direction (e.g., 'NW', 'S', 'Variable')." }
      },
      required: ['speed', 'direction']
    },
    cloudCover: {
      type: Type.NUMBER,
      description: "The percentage of cloud cover (0-100)."
    }
  },
  required: ['verdict', 'summary', 'probabilityOfPrecipitation', 'temperature', 'wind', 'cloudCover']
};

export const getWeatherAndImage = async (location: string, date: string): Promise<{ weather: WeatherData; imageUrl: string }> => {
  const weatherPrompt = `
    Act as an expert meteorologist with access to all of NASA's satellite data (like GPM, MODIS, GOES). 
    Provide a detailed weather forecast for a parade in ${location} on ${date}.
    Focus on elements crucial for an outdoor event.
    Generate your response in JSON format according to the provided schema.
  `;

  const weatherResponse = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: weatherPrompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: weatherSchema,
    },
  });

  const weatherText = weatherResponse.text;
  const weather: WeatherData = JSON.parse(weatherText);

  let imagePrompt = `A beautiful, vibrant, cinematic photo of a cheerful parade in ${location}.`;
  if (weather.probabilityOfPrecipitation > 50) {
      imagePrompt += ` People are holding colorful umbrellas under a light, misty rain, but are still having fun. The atmosphere is joyful despite the weather.`;
  } else if (weather.cloudCover > 60) {
      imagePrompt += ` The sky is overcast with dramatic, soft clouds, but the parade is still bright and full of energy.`;
  } else {
      imagePrompt += ` The sun is shining brightly, with blue skies and happy crowds. Golden hour lighting.`;
  }
   imagePrompt += ` Highly detailed, 8k, professional photography.`;

  const imageResponse = await ai.models.generateImages({
    model: 'imagen-4.0-generate-001',
    prompt: imagePrompt,
    config: {
      numberOfImages: 1,
      aspectRatio: '16:9',
      outputMimeType: 'image/jpeg'
    },
  });

  const base64ImageBytes = imageResponse.generatedImages[0].image.imageBytes;
  const imageUrl = `data:image/jpeg;base64,${base64ImageBytes}`;

  return { weather, imageUrl };
};

export const getAssistantResponse = async (question: string, weather: WeatherData, location: string, date: string): Promise<string> => {
  const formattedDate = new Date(date + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const prompt = `
    You are a friendly and helpful parade planning assistant.
    The user has received the following weather forecast for a parade in ${location} on ${formattedDate}:
    - Verdict: ${weather.verdict}
    - Summary: ${weather.summary}
    - Chance of Rain: ${weather.probabilityOfPrecipitation}%
    - Day Temperature: ${weather.temperature.day}°C
    - Night Temperature: ${weather.temperature.night}°C
    - Wind: ${weather.wind.speed} km/h from the ${weather.wind.direction}
    - Cloud Cover: ${weather.cloudCover}%

    Based *only* on this information, answer the user's question concisely and helpfully.

    User's question: "${question}"
  `;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
  });

  return response.text;
};
