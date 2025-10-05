
import React from 'react';

interface InputFormProps {
  location: string;
  setLocation: (location: string) => void;
  date: string;
  setDate: (date: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  isLoading: boolean;
}

export const InputForm: React.FC<InputFormProps> = ({ location, setLocation, date, setDate, onSubmit, isLoading }) => {
  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div>
        <label htmlFor="location" className="block text-sm font-medium text-gray-300 mb-1">
          Parade Location
        </label>
        <input
          type="text"
          id="location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="e.g., New York City"
          className="w-full px-4 py-2 bg-gray-800/50 text-white border border-blue-800 rounded-lg focus:ring-sky-500 focus:border-sky-500 transition"
          required
        />
      </div>
      <div>
        <label htmlFor="date" className="block text-sm font-medium text-gray-300 mb-1">
          Parade Date
        </label>
        <input
          type="date"
          id="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full px-4 py-2 bg-gray-800/50 text-white border border-blue-800 rounded-lg focus:ring-sky-500 focus:border-sky-500 transition"
          required
        />
      </div>
      <button
        type="submit"
        disabled={isLoading}
        className="w-full bg-gradient-to-r from-sky-600 to-blue-700 text-white font-bold py-3 px-4 rounded-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-red-500"
      >
        {isLoading ? 'Consulting the Satellites...' : 'Predict Weather'}
      </button>
    </form>
  );
};
