import { tavily } from '@tavily/core'; // used while working with typescript
const client = tavily({ apiKey:process.env.TAVILY_API_KEY });
import z from "zod"; 
import { generateText, Output, streamText } from 'ai';
import {PROMPT_TEMPLATE, SYSTEM_PROMPT} from './prompt';

import express from "express";
const app = express();
app.use(express.json());

app.post("/purplexity_ask", async(req,res) => {

    // get the query from teh iser
    const query = req.body.query;
    //make sure user has access to token

    // check id we have search indeced fro a similar querery

    // do some contect engineering on the prompt + web search responses
    const webSearchResponse = await client.search("query", {
        searchDepth: "advanced"
    });
    const webSearchResult = webSearchResponse.results;
    
    // hit the llm and stream back the responses
    const prompt = PROMPT_TEMPLATE
    .replace("{{WEB_SEARCH_RESULTS}}", JSON.stringify(webSearchResult))
    .replace("{{USER_QUERY}}", query);

    const result = streamText({
    model: 'auto',
    prompt: prompt,
    system: SYSTEM_PROMPT,
    output: Output.object({
        schema: z.object({
            followUps: z.array(z.string()),
            answer: z.string()
        }),
    })
    });

    for await (const textPart of result.textStream){
        process.stdout.write(textPart);
    }
 
    // also stream back the source and the ofllow up question can be generated froma a paralellel search.

    //clsoe the event stream

});
app.listen(3000);