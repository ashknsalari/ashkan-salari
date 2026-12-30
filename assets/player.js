(function(){
  const audio = document.getElementById('ap-audio');
  const player = document.getElementById('ash-player');
  if(!audio || !player) return;

  const base = document.body.dataset.base || '';
  const playBtn = document.getElementById('ap-play');
  const title = document.getElementById('ap-title');
  const cover = document.getElementById('ap-cover');
  const seek = document.getElementById('ap-seek');
  const current = document.getElementById('ap-current');
  const duration = document.getElementById('ap-duration');
  const volume = document.getElementById('ap-volume');
  const mute = document.getElementById('ap-mute');
  const openBtn = document.getElementById('ap-open');
  const closeBtn = document.getElementById('ap-close');

  if(!playBtn || !title || !cover || !seek || !current ||
     !duration || !volume || !mute || !openBtn || !closeBtn) return;

  const tracks = [
    {title:'ATОMI',src:base+'music/atomi_mix.mp3',cover:base+'covers/atomi-cover.webp'},
    {title:'SOS MOMENTO',src:base+'music/SOS MOMENTO.mp3',cover:null}
  ];

  let index = 0;

  let closeTimer = null;

  function openPlayer(){
    clearTimeout(closeTimer);
    player.classList.remove('is-closing');
    player.classList.add('is-open');
    openBtn.setAttribute('aria-expanded','true');
  }

  function closePlayer(){
    if(!player.classList.contains('is-open')) return;

    clearTimeout(closeTimer);
    player.classList.add('is-closing');
    openBtn.setAttribute('aria-expanded','false');

    closeTimer = setTimeout(()=>{
      player.classList.remove('is-open','is-closing');
      closeTimer = null;
    },260);
  }

  openBtn.addEventListener('click',openPlayer);
  closeBtn.addEventListener('click',function(event){
    event.preventDefault();
    event.stopPropagation();
    closePlayer();
  });

  function timeText(value){
    if(!Number.isFinite(value)) return '0:00';
    const m = Math.floor(value/60);
    const s = Math.floor(value%60).toString().padStart(2,'0');
    return m + ':' + s;
  }

  function loadTrack(i){
    index = (i + tracks.length) % tracks.length;
    const track = tracks[index];
    title.textContent = track.title;

    if(track.cover){
      cover.src = track.cover;
      cover.alt = track.title + ' cover';
      cover.classList.remove('ap-placeholder');
    }else{
      cover.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="108" height="108" viewBox="0 0 108 108"%3E%3Crect width="108" height="108" fill="%23100706"/%3E%3Ctext x="54" y="58" fill="%23ff392e" font-size="13" font-weight="900" text-anchor="middle" font-family="Arial"%3EASHKAN%3C/text%3E%3C/svg%3E';
      cover.alt = 'ASHKAN SALARI';
      cover.classList.add('ap-placeholder');
    }

    audio.src = track.src;
    audio.load();
    seek.value = 0;
    current.textContent = '0:00';
    duration.textContent = '0:00';
    playBtn.textContent = '▶';
  }

  async function togglePlay(){
    if(audio.paused){
      try{
        await audio.play();
      }catch(e){
        playBtn.textContent = '▶';
      }
    }else{
      audio.pause();
    }
  }

  document.querySelectorAll('.track-play[data-track-index]').forEach(button=>{
    button.addEventListener('click',()=>{
      const selectedIndex = Number(button.dataset.trackIndex);
      if(!Number.isInteger(selectedIndex) || !tracks[selectedIndex]) return;

      openPlayer();
      loadTrack(selectedIndex);
      togglePlay();
      player.scrollIntoView({behavior:'smooth',block:'nearest'});
    });
  });

  playBtn.addEventListener('click',togglePlay);

  document.getElementById('ap-prev').addEventListener('click',()=>{
    loadTrack(index-1);
    togglePlay();
  });

  document.getElementById('ap-next').addEventListener('click',()=>{
    loadTrack(index+1);
    togglePlay();
  });

  audio.addEventListener('play',()=>playBtn.textContent='❚❚');
  audio.addEventListener('pause',()=>playBtn.textContent='▶');

  audio.addEventListener('error',()=>{
    playBtn.textContent='▶';
    title.textContent=tracks[index].title+' — AUDIO ERROR';
  });

  audio.addEventListener('loadedmetadata',()=>{
    duration.textContent=timeText(audio.duration);
  });

  audio.addEventListener('timeupdate',()=>{
    current.textContent=timeText(audio.currentTime);
    if(Number.isFinite(audio.duration) && audio.duration>0){
      seek.value=(audio.currentTime/audio.duration)*1000;
    }
  });

  audio.addEventListener('ended',()=>{
    loadTrack(index+1);
    togglePlay();
  });

  seek.addEventListener('input',()=>{
    if(Number.isFinite(audio.duration) && audio.duration>0){
      audio.currentTime=(Number(seek.value)/1000)*audio.duration;
    }
  });

  volume.addEventListener('input',()=>{
    audio.volume=Number(volume.value);
    audio.muted=false;
    mute.textContent=audio.volume===0?'🔇':'🔊';
  });

  mute.addEventListener('click',()=>{
    audio.muted=!audio.muted;
    mute.textContent=audio.muted?'🔇':'🔊';
  });

  audio.volume=0.8;
  loadTrack(0);
  closePlayer();
})();
