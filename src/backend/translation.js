const TRANSLATOR_INSTRUCTIONS = `
You are an expert multilingual translator.

For normal requests, translate the source text into the requested ISO 639-1 language.
Return only the translated text, without explanations or quotation marks.

If the user explicitly asks about a previous conversation or message, such as
"What did I ask two turns ago?" or "what i asked you in last/previous conversation?" or "can you please tell what i asked you in last turn?", answer using the available conversation history.
Return the relevant previous message or messages in chronological order.
If the requested history is unavailable, clearly say that it cannot be found.

For history requests, return only the answer and do not translate the request as ordinary source text.
`;

let messages = [];

export async function translateAndMaybeIllustrate(openai, { sourceText, selectedLanguage, model }) {

  messages.push({
    role: 'user',
    content: `Target language code: ${selectedLanguage.trim().toLowerCase()}\nSource text: ${sourceText.trim()}`,
  });

  const translationResponse = await openai.responses.create({
    model,
    instructions: TRANSLATOR_INSTRUCTIONS,
    input: messages,
  });

  const translation = translationResponse.output_text?.trim() ?? '';

  messages.push({
    role:'assistant',
    content: translation 
  });

  // decide the request needs illustration image or not?
  const classificationResponse = await openai.responses.create({
    model,
    instructions: `Decide whether the source text describes a concrete physical object or visible physical scene that would benefit from an educational illustration. Generate an image for objects such as a clock, signboard, pencil, bottle, paper, chair, or cat. Do not generate an image for abstract ideas, emotions, actions, grammar, or ordinary sentences with no visual subject. Return only the requested JSON schema.`,
    input: sourceText.trim(),
    text: {
      format: {
        type: 'json_schema',
        name: 'physical_object_decision',
        strict: true,
        schema: {
          type: 'object',
          additionalProperties: false,
          properties: {
            shouldGenerateImage: { type: 'boolean' },
            subject: { type: 'string' },
          },
          required: ['shouldGenerateImage', 'subject'],
        },
      },
    },
  });

  let decision;
  try {
    decision = JSON.parse(classificationResponse.output_text);
    
  } catch(error) {
    decision = { shouldGenerateImage: false, subject: '' };
  }

  // generate image of shouldGenerateImage is true
  let image = null;
  if (decision.shouldGenerateImage === true && decision.subject.trim()) {
    const imageResponse = await openai.responses.create({
      model,
      input: `Create a clear, simple educational illustration of ${decision.subject}. Do not include written words, labels, logos, or watermarks.`,
      tools: [{
        type: 'image_generation',
        model: 'gpt-image-2.5-flare',
        size: '1024x1024',
        quality: 'low',
      }],
      tool_choice: { type: 'image_generation' },
    });

    const imageCall = imageResponse.output.find(
      (item) => item.type === 'image_generation_call'
    );
    if (imageCall?.result) {
      image = imageCall.result.startsWith('data:')
        ? imageCall.result
        : `data:image/png;base64,${imageCall.result}`;
    }
  }

  return { translation, shouldGenerateImage: decision.shouldGenerateImage, image};
}
