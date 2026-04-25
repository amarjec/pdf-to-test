# PYQ Exam Simulator

A production-ready local Next.js application that turns uploaded Previous Year Question (PYQ) PDFs into a timed exam interface using Gemini.

Users can:

- Upload a `.pdf` exam paper
- Let Gemini extract MCQs, subject sections, options, and answer keys
- Attempt the paper inside a timed exam environment
- Auto-submit when the timer ends
- Review score, accuracy, attempted count, and question-by-question analysis

## Tech Stack

- Next.js 14 App Router
- TypeScript
- Tailwind CSS
- React Context API
- Lucide React
- Gemini via `@google/generative-ai`
- Google file upload flow via `GoogleAIFileManager`

## Features

- PDF upload with loading and error states
- Gemini-powered MCQ extraction
- Subject-wise tabs during the exam
- Timer with auto-submit at `00:00`
- Question palette with status colors
- Negative marking support
- Results dashboard with detailed review
- Local state persistence via `localStorage`

## Scoring Logic

The results page uses this exact scoring:

- Correct answer: `+4`
- Incorrect answer: `-1`
- Unattempted: `0`

## Project Structure

```text
app/
  api/parse/route.ts       # PDF upload + Gemini parsing API
  exam/page.tsx            # Active exam environment
  results/page.tsx         # Post-exam analytics
  globals.css              # Tailwind/global styles
  layout.tsx               # Root layout + provider
  page.tsx                 # Upload/config screen
components/
  QuestionPalette.tsx      # Sidebar question navigator
context/
  ExamContext.tsx          # Exam state + timer + actions
types/
  exam.ts                  # Shared TypeScript interfaces
```

## Environment Variables

Create a `.env.local` file in the project root:

```bash
GEMINI_API_KEY=your_google_ai_api_key_here
```

You can also use:

```bash
GOOGLE_API_KEY=your_google_ai_api_key_here
```

The API route checks `GEMINI_API_KEY` first, then `GOOGLE_API_KEY`.

## Local Development

### 1. Install dependencies

```bash
npm install
```

### 2. Start the dev server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

### 3. Production build check

```bash
npm run build
npm start
```

## How It Works

### Upload flow

1. The user uploads a PDF from the home page.
2. The browser sends the PDF to `POST /api/parse`.
3. The API route writes the file to `/tmp`.
4. `GoogleAIFileManager` uploads that PDF to Google and returns a file URI.
5. Gemini `gemini-2.5-flash` reads the uploaded PDF and returns structured JSON.
6. The app normalizes the extracted questions and stores them in React Context.
7. The user is routed to `/exam`.

### Exam flow

1. Questions are grouped by subject.
2. The timer starts immediately after exam data is set.
3. Each question can be visited, answered, or cleared.
4. When the timer reaches zero, the exam auto-submits.
5. The results page calculates score, accuracy, and answer breakdown.

## Important Notes

- The parser expects MCQ-style PDFs with an answer key present in the document.
- Gemini extraction quality depends on PDF quality and OCR readability.
- Very noisy scans may produce incomplete questions or mismatched answers.
- Exam state is stored in browser `localStorage`, so refreshes do not immediately lose progress.
- The `/api/parse` route uses `runtime = "nodejs"` because file upload handling relies on a Node runtime.

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
```

## Deployment

You can deploy this app to either Vercel or Render.

---

## Deploy To Vercel

Vercel is the simplest option for Next.js.

### Option 1: Deploy from GitHub

1. Push this project to a GitHub repository.
2. Go to [https://vercel.com](https://vercel.com).
3. Click `Add New Project`.
4. Import your GitHub repository.
5. In the project settings, add this environment variable:

```text
GEMINI_API_KEY=your_google_ai_api_key_here
```

6. Keep the default framework preset as `Next.js`.
7. Click `Deploy`.

### Vercel Build Settings

Usually Vercel detects everything automatically, but these are the expected values:

- Build Command: `npm run build`
- Output Directory: leave empty
- Install Command: `npm install`

### Redeploy after env changes

If you add or update environment variables after the first deploy:

1. Open your Vercel project
2. Go to `Settings -> Environment Variables`
3. Save the variable
4. Redeploy the latest deployment

### Custom domain on Vercel

1. Open the deployed project in Vercel
2. Go to `Settings -> Domains`
3. Add your domain
4. Update DNS records as Vercel instructs

---

## Deploy To Render

Render can host this as a Node web service.

### Option 1: Deploy from GitHub

1. Push this project to GitHub.
2. Go to [https://render.com](https://render.com).
3. Click `New +`
4. Choose `Web Service`
5. Connect your GitHub repository

Use these settings:

- Environment: `Node`
- Build Command: `npm install && npm run build`
- Start Command: `npm run start`

Add this environment variable in Render:

```text
GEMINI_API_KEY=your_google_ai_api_key_here
```

### Recommended Render instance

Start with at least a basic instance that can comfortably handle PDF uploads and server-side parsing requests.

### Render Notes

- Render runs the Next.js app as a Node server using `next start`.
- The app writes uploaded PDFs to `/tmp`, which is safe for temporary runtime processing.
- Persistent storage is not required because uploaded PDFs are temporary and exam state is stored client-side.

---

## Make It Live After Deployment

Once Vercel or Render finishes deployment:

1. Open the generated live URL
2. Add your Gemini API key in the platform environment settings if not already added
3. Redeploy if needed
4. Upload a PYQ PDF and test the full exam flow

Example live URLs:

- Vercel: `https://your-project-name.vercel.app`
- Render: `https://your-project-name.onrender.com`

## Recommended Production Checklist

- Set `GEMINI_API_KEY` in production
- Test with a real PDF after deployment
- Verify `/api/parse` works in the deployed environment
- Check that the upload completes within your hosting plan limits
- Add a custom domain if this will be publicly shared

## Troubleshooting

### `500` from `/api/parse`

Possible reasons:

- Missing API key
- Gemini returned incomplete structured output
- PDF is too noisy or difficult to parse
- Hosting environment timed out during parsing

What to check:

- Deployment logs
- Server logs for the parse route
- Environment variables
- Whether the PDF has a readable answer key

### Uploaded PDF works locally but fails in production

Check:

- Production environment variable configuration
- Platform timeout limits
- Whether the deployed service has enough resources

### The exam page redirects back home

This usually means no parsed exam state exists in context or browser storage. Upload a PDF again to create a new session.

## API Route Reference

### `POST /api/parse`

Accepts:

- `multipart/form-data`
- field name: `file`

Returns:

```json
{
  "questions": [
    {
      "id": "q-1",
      "subject": "Physics",
      "questionText": "What is ...?",
      "options": ["A", "B", "C", "D"],
      "correctAnswer": "A"
    }
  ]
}
```

Error response:

```json
{
  "error": "Failed to parse the PDF."
}
```

## Future Improvements

- Add authentication
- Store exam history in a database
- Add PDF text preview before starting the exam
- Add support for manual answer-key correction
- Add analytics charts and exportable reports
- Add section-wise timers
- Add dark mode or theme switcher

## License

Use this project for personal, internal, or educational purposes unless you choose to add a formal license.
