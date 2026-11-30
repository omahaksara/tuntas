import AudioStudio from "./AudioStudio";

export const metadata = {
  title: "Audio Studio Pro — TUNTAS",
  description: "Pemutar audio, equalizer 10-band, mixer stereo, analyzer, dan rekam output langsung di browser.",
};

export default function AudioPage() {
  return <AudioStudio />;
}
