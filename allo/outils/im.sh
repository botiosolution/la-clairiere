# im.sh nom largeur hauteur graine "texte"
cd /tmp/claude-0/s/136684180965/scratchpad/zi; ./sd/b/bin/sd-cli --diffusion-model z-image-turbo-Q4_K_M.gguf --vae diffusion_pytorch_model.safetensors --llm Qwen3-4B-Q8_0.gguf --cfg-scale 1.0 --steps ${PAS:-8} --diffusion-fa -W $2 -H $3 -s $4 -t 4 -p "$5" -o o/$1.png
