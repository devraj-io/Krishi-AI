import axios from 'axios';

const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_FLASK_API_URL, // e.g. https://your-flask-app.com
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

export interface CropInput {
  nitrogen: number;
  phosphorous: number;
  potassium: number;
  ph: number;
  rainfall: number;
  temperature: number;
  humidity: number;
}

export interface FertilizerInput {
  nitrogen: number;
  phosphorous: number;
  potassium: number;
  cropname: string;
}

export const predictCrop = async (data: CropInput) => {
  const response = await api.post('/crop_prediction', data); 
  return response.data;
};

export const predictFertilizer = async (data: FertilizerInput) => {
  const response = await api.post('/fertilizer-predict', data); 
  return response.data;
};

export const chatWithAI = async (message: string, lang: string = 'en') => {
  const response = await api.post('/chat', { message, lang });
  return response.data;
};

export const detectDisease = async (imageUri: string) => {
  const formData = new FormData();
  formData.append('image', {
    uri: imageUri,
    name: 'photo.jpg',
    type: 'image/jpeg'
  } as any);

  const response = await api.post('/predict', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};
