// Toca o som de acerto ao clicar no país com loop
export function playCountryClickSound() {
  let audio = document.getElementById('countryClickAudio');
  if (!audio) {
    audio = document.createElement('audio');
    audio.id = 'countryClickAudio';
    audio.src = 'som-acerto-loop.mp3';
    audio.preload = 'auto';
    document.body.appendChild(audio);
  }
  audio.currentTime = 0;
  audio.play();
}
