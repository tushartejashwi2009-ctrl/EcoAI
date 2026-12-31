# EcoAI — Live Greener

A lightweight sustainability education web app with waste-sorting guidance, an eco question assistant, voice input/output where supported, and a photo upload interface.

## Deploy

The project is a static web app. Deploy the repository root on Vercel with no build command and `.` as the output directory.

## Waste image recognition

The photo interface does not provide a real prediction until a trained Google Teachable Machine image model is exported and added under `model/`. The required files are `model/model.json`, `model/metadata.json`, and the referenced weight file(s). The intended classes are Plastic, Paper & Cardboard, Metal, and Organic Waste. Do not report accuracy until the model is tested on separate images.

## Notes

Voice features depend on browser support. The assistant responses are rule-based educational guidance, not a generative AI service. Follow local municipal waste-management rules.