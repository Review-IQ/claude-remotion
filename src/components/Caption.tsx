import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";

export const captionWordSchema = z.object({
	text: z.string(),
	start: z.number(), // seconds
	end: z.number(), // seconds
});

export type CaptionWord = z.infer<typeof captionWordSchema>;

export const captionSchema = z.object({
	words: z.array(captionWordSchema),
	className: z.string().optional(),
});

export type CaptionProps = z.infer<typeof captionSchema>;

export const Caption: React.FC<CaptionProps> = ({ words, className }) => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const currentTime = frame / fps;

	return (
		<div className="absolute bottom-16 left-0 right-0 flex justify-center px-10 z-50">
			<div
				className={`px-5 py-2.5 rounded-xl max-w-3xl bg-black/60 ${className ?? ""}`}
			>
				<p className="text-3xl font-semibold leading-snug text-center tracking-wide">
					{words.map((word, index) => {
						const isActive = currentTime >= word.start && currentTime < word.end;
						return (
							<span
								key={index}
								className={`transition-colors duration-150 ${isActive ? "text-white" : "text-white/70"}`}
							>
								{word.text}
								{index < words.length - 1 ? " " : ""}
							</span>
						);
					})}
				</p>
			</div>
		</div>
	);
};
