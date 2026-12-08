import os


def load_editor():
    import torch

    backend = os.getenv("IMAGE_BACKEND", "pix2pix")
    if backend == "pix2pix":
        from diffusers import StableDiffusionInstructPix2PixPipeline

        model = os.getenv("IMAGE_MODEL", "timbrooks/instruct-pix2pix")
        pipeline = StableDiffusionInstructPix2PixPipeline.from_pretrained(
            model, torch_dtype=torch.float16
        ).to("cuda")

        @torch.inference_mode()
        def edit(image, prompt):
            result = pipeline(
                prompt,
                image=image,
                num_inference_steps=24,
                image_guidance_scale=1.8,
                guidance_scale=6.0,
            )
            if result.nsfw_content_detected and result.nsfw_content_detected[0]:
                return None
            return result.images[0]

        return edit

    if backend == "qwen":
        from diffusers import QwenImageEditPipeline

        model = os.getenv("IMAGE_MODEL", "Qwen/Qwen-Image-Edit")
        pipeline = QwenImageEditPipeline.from_pretrained(model, torch_dtype=torch.bfloat16)
        # Keep inactive components in host RAM to reduce peak GPU memory use.
        pipeline.enable_model_cpu_offload()

        @torch.inference_mode()
        def edit(image, prompt):
            return pipeline(
                image=image,
                prompt=prompt,
                negative_prompt=" ",
                true_cfg_scale=4.0,
                num_inference_steps=30,
            ).images[0]

        return edit

    raise ValueError(f"Unknown IMAGE_BACKEND: {backend}")
