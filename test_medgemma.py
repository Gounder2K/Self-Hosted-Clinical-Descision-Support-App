from transformers import pipeline
import torch

pipe = pipeline(
    "text-generation",
    model="google/medgemma-4b-it",
    torch_dtype=torch.bfloat16,
    device_map="auto",
)

messages = [
    {"role": "user", "content": "What are the red flags for chest pain presentation?"}
]

output = pipe(messages, max_new_tokens=400)
print(output[0]["generated_text"][-1]["content"])
