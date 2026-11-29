export function buildTailoringInput({
  jobDescription,
  resumeText,
  goals,
  extraInfo,
}: {
  jobDescription: string;
  resumeText: string;
  goals?: string | null;
  extraInfo?: string;
}) {
  let input = `JOB POSTING\n${jobDescription}\n\nCANDIDATE RESUME\n${resumeText.slice(0, 20000)}`;
  if (goals) input += `\n\nCANDIDATE GOALS\n${goals}`;
  if (extraInfo?.trim()) {
    input += `\n\nADDITIONAL INFORMATION FOR THIS RESUME (consider relevant candidate-provided facts and tailoring preferences; do not invent qualifications or replace the source resume contact header)\n${extraInfo.trim()}`;
  }
  return input;
}