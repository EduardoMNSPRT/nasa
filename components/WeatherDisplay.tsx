
import React from 'react';
import { WeatherData } from '../types';
import { SunIcon } from './icons/SunIcon';
import { RainIcon } from './icons/RainIcon';
import { CloudIcon } from './icons/CloudIcon';
import { WindIcon } from './icons/WindIcon';
import { ThermometerIcon } from './icons/ThermometerIcon';

interface WeatherDisplayProps {
  data: WeatherData;
  location: string;
  date: string;
}

const InfoCard: React.FC<{ icon: React.ReactNode; title: string; value: string; unit?: string }> = ({ icon, title, value, unit }) => (
    <div className="bg-gray-800/50 rounded-lg p-4 flex items-center space-x-3">
        <div className="text-sky-400">{icon}</div>
        <div>
            <p className="text-sm text-gray-400">{title}</p>
            <p className="font-bold text-lg text-white">{value} <span className="text-sm font-normal text-gray-300">{unit}</span></p>
        </div>
    </div>
);

export const WeatherDisplay: React.FC<WeatherDisplayProps> = ({ data, location, date }) => {
    const formattedDate = new Date(date + 'T00:00:00').toLocaleString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });

  return (
    <div className="bg-blue-900/40 backdrop-blur-sm rounded-2xl shadow-lg p-6 md:p-8 border border-blue-800 h-full animate-fade-in">
        <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-white">{data.verdict}</h2>
            <p className="text-gray-300">Forecast for {location} on {formattedDate}</p>
        </div>
        
        <p className="text-gray-200 mb-6 text-center bg-blue-900/70 p-4 rounded-lg border border-blue-700">
            {data.summary}
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-3 bg-gray-800/50 rounded-lg p-4 flex items-center space-x-4">
                 <div className="text-red-500"><RainIcon /></div>
                 <div>
                    <p className="text-sm text-gray-400">Chance of Rain</p>
                    <p className="font-bold text-2xl text-white">{data.probabilityOfPrecipitation}%</p>
                </div>
            </div>
           
            <InfoCard icon={<ThermometerIcon />} title="Day Temp" value={data.temperature.day.toString()} unit="°C" />
            <InfoCard icon={<ThermometerIcon className="opacity-70" />} title="Night Temp" value={data.temperature.night.toString()} unit="°C" />
            <InfoCard icon={<WindIcon />} title="Wind" value={data.wind.speed.toString()} unit={`km/h ${data.wind.direction}`} />
            <InfoCard icon={<CloudIcon />} title="Cloud Cover" value={data.cloudCover.toString()} unit="%" />
        </div>
    </div>
  );
};
