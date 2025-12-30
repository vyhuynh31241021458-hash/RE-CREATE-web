interface GenerateImageParams {
  prompt: string;
  target_path: string;
  width?: number;
  height?: number;
  model?: string;
}

export async function generateImage(params: GenerateImageParams): Promise<string> {
  const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "google/gemini-2.5-flash-image-preview",
      messages: [
        {
          role: "user",
          content: params.prompt
        }
      ],
      modalities: ["image", "text"]
    })
  });

  const data = await response.json();
  const imageUrl = data.choices?.[0]?.message?.images?.[0]?.image_url?.url;
  
  if (!imageUrl) {
    throw new Error("Failed to generate image");
  }

  return imageUrl;
}
