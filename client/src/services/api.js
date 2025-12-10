import { Platform } from 'react-native';

// Access the API URL from the environment variable (create a .env file in the client folder)
// Example .env: EXPO_PUBLIC_API_URL=http://192.168.1.5:8000
// If not defined, it falls back to localhost (iOS) or 10.0.2.2 (Android Emulator)
const API_URL = process.env.EXPO_PUBLIC_API_URL ||
    (Platform.OS === 'android' ? 'http://10.0.2.2:8000' : 'http://localhost:8000');

export const getTrips = async () => {
    try {
        const response = await fetch(`${API_URL}/trips/`);
        if (!response.ok) {
            throw new Error('Failed to fetch trips');
        }
        return await response.json();
    } catch (error) {
        console.error('Error fetching trips:', error);
        throw error;
    }
};

export const createTrip = async (tripData) => {
    try {
        const response = await fetch(`${API_URL}/trips/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(tripData),
        });
        if (!response.ok) {
            throw new Error('Failed to create trip');
        }
        return await response.json();
    } catch (error) {
        console.error('Error creating trip:', error);
        throw error;
    }
};

export const updateTrip = async (id, tripData) => {
    try {
        const response = await fetch(`${API_URL}/trips/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(tripData),
        });
        if (!response.ok) {
            throw new Error('Failed to update trip');
        }
        return await response.json();
    } catch (error) {
        console.error('Error updating trip:', error);
        throw error;
    }
};

export const deleteTrip = async (id) => {
    try {
        const response = await fetch(`${API_URL}/trips/${id}`, {
            method: 'DELETE',
        });
        if (!response.ok) {
            throw new Error('Failed to delete trip');
        }
        return await response.json();
    } catch (error) {
        console.error('Error deleting trip:', error);
        throw error;
    }
};
