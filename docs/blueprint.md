# **App Name**: AIGemini Interview

## Core Features:

- Webcam Feed: Display live webcam feed using MediaDevices.getUserMedia.
- Live Transcription: Transcribe user speech in real-time using the Web Speech API.
- Initial Question Generation: Generate the initial interview question using the Gemini API.
- Answer Analysis: Analyze the transcribed user answer using Gemini API to provide grammar correction and extract keywords.
- Follow-up Question Generation: Generate a relevant follow-up question using the Gemini API based on the user's answer and extracted keywords. The AI tool determines whether the extracted keywords would add value to the conversation.
- Q&A History: Display a scrollable list of questions and answers stored in localStorage.
- Interview Control: Start and end interview with floating buttons.

## Style Guidelines:

- Primary color: Dark blue (#3F51B5) to convey professionalism and trust.
- Background color: Very light gray (#F0F2F5) to reduce eye strain during long sessions.
- Accent color: Teal (#009688) to highlight key UI elements such as active buttons or links.
- Body and headline font: 'Inter' sans-serif, known for its clean and readable appearance.
- Use simple, clear icons from a library like FontAwesome for 'start', 'end', and other interface actions.
- Implement a split-screen layout with webcam and transcription on the left and Q&A history on the right.
- Use smooth, subtle transitions when adding new Q&A entries to the history.