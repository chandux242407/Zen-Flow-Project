import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { taskTitle, taskDescription } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    console.log("Breaking down task:", taskTitle);

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { 
            role: "system", 
            content: `You are a productivity coach specializing in helping neurodiverse individuals (ADHD/ASD) break down tasks. 
            
Your job is to take a task and break it into 3-5 small, concrete, actionable micro-steps. Each step should:
- Be completable in 5-15 minutes
- Start with a clear action verb
- Be specific and unambiguous
- Feel achievable and not overwhelming

Return ONLY a JSON array of strings, each being a micro-step. No explanation, just the JSON array.
Example: ["Open the document and read the first paragraph", "List 3 key points from what you read", "Write one sentence summarizing each key point"]` 
          },
          { 
            role: "user", 
            content: `Break down this task into micro-steps:\n\nTask: ${taskTitle}${taskDescription ? `\n\nDetails: ${taskDescription}` : ''}` 
          }
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI usage limit reached. Please check your account." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    
    console.log("AI response:", content);

    // Parse the JSON array from the response
    let microSteps: string[];
    try {
      // Try to extract JSON array from the response
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        microSteps = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error("No JSON array found");
      }
    } catch {
      // Fallback: split by newlines if JSON parsing fails
      microSteps = content
        .split('\n')
        .filter((line: string) => line.trim())
        .map((line: string) => line.replace(/^[\d.\-*]+\s*/, '').trim())
        .slice(0, 5);
    }

    return new Response(JSON.stringify({ microSteps }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("Error in break-it-down function:", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
