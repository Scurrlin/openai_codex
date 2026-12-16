import express from 'express';
import * as dotenv from 'dotenv';
import cors from 'cors';
import OpenAI from 'openai';

dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const app = express();
// Only pages served from this machine may call the API and spend the key's credit
app.use(cors({ origin: /^http:\/\/localhost(:\d+)?$/ }));
app.use(express.json());

app.get('/', async (req, res) => {
  res.status(200).send({
    message: 'Hello from Codex!',
  });
});

app.post('/', async (req, res) => {
  try {
    const prompt = req.body.prompt;

    const response = await openai.responses.create({
      model: 'gpt-5.6-terra',
      input: `${prompt}`,
      reasoning: { effort: 'none' },
      max_output_tokens: 3000,
    });

    res.status(200).send({
      bot: response.output_text,
    });
  } catch (error) {
    console.log(error);
    // OpenAI's own message can repeat part of the API key, so it stays in this log
    res.status(500).send({ error: 'The request to OpenAI failed. See the server log.' });
  }
});

app.listen(5001, () => console.log('Server is running on port http://localhost:5001'));
