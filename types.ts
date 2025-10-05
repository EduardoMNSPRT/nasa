
export interface WeatherData {
  verdict: string;
  summary: string;
  probabilityOfPrecipitation: number;
  temperature: {
    day: number;
    night: number;
  };
  wind: {
    speed: number;
    direction: string;
  };
  cloudCover: number;
}
