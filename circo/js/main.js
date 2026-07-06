(function(){
  "use strict";

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* =========================================================
     AUDIO ENGINE (Web Audio API — synthesized, no external files)
  ========================================================= */
  var AudioEngine = (function(){
    var ctx = null;
    var masterGain, musicGain, ambienceGain, sfxGain;
    var musicTimer = null;
    var ambienceSource = null;

    function init(){
      if(ctx) return;
      var AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
      masterGain = ctx.createGain(); masterGain.gain.value = 1;
      musicGain = ctx.createGain(); musicGain.gain.value = 0.0;
      ambienceGain = ctx.createGain(); ambienceGain.gain.value = 0.0;
      sfxGain = ctx.createGain(); sfxGain.gain.value = 0.5;
      musicGain.connect(masterGain);
      ambienceGain.connect(masterGain);
      sfxGain.connect(masterGain);
      masterGain.connect(ctx.destination);
    }

    function makeNoiseBuffer(duration){
      var bufferSize = ctx.sampleRate * duration;
      var buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      var data = buffer.getChannelData(0);
      for(var i=0;i<bufferSize;i++){ data[i] = Math.random()*2-1; }
      return buffer;
    }

    // Soft crowd murmur: filtered looping noise with slow amplitude wobble
    function startCrowdAmbience(){
      if(!ctx || ambienceSource) return;
      var buffer = makeNoiseBuffer(4);
      ambienceSource = ctx.createBufferSource();
      ambienceSource.buffer = buffer;
      ambienceSource.loop = true;

      var filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 500;
      filter.Q.value = 0.6;

      var wobble = ctx.createOscillator();
      wobble.frequency.value = 0.15;
      var wobbleGain = ctx.createGain();
      wobbleGain.gain.value = 0.03;
      wobble.connect(wobbleGain);
      wobbleGain.connect(ambienceGain.gain);
      wobble.start();

      ambienceSource.connect(filter);
      filter.connect(ambienceGain);
      ambienceSource.start();

      ambienceGain.gain.setValueAtTime(0, ctx.currentTime);
      ambienceGain.gain.linearRampToValueAtTime(0.09, ctx.currentTime + 1.2);
    }

    function stopCrowdAmbience(fadeTime){
      if(!ambienceGain) return;
      ambienceGain.gain.linearRampToValueAtTime(0, ctx.currentTime + (fadeTime||1));
    }

    // Curtain whoosh: noise burst through a sweeping lowpass filter
    function playCurtainWhoosh(){
      if(!ctx) return;
      var buffer = makeNoiseBuffer(2.2);
      var src = ctx.createBufferSource();
      src.buffer = buffer;
      var filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(200, ctx.currentTime);
      filter.frequency.linearRampToValueAtTime(4000, ctx.currentTime + 1.4);
      filter.frequency.linearRampToValueAtTime(300, ctx.currentTime + 2.2);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0, ctx.currentTime);
      g.gain.linearRampToValueAtTime(0.35, ctx.currentTime + 0.3);
      g.gain.linearRampToValueAtTime(0, ctx.currentTime + 2.2);
      src.connect(filter); filter.connect(g); g.connect(sfxGain);
      src.start(); src.stop(ctx.currentTime + 2.3);
    }

    // Circus calliope theme: looping playful melody using square/triangle oscillators
    function startCircusTheme(){
      if(!ctx) return;
      musicGain.gain.setValueAtTime(0, ctx.currentTime);
      musicGain.gain.linearRampToValueAtTime(0.16, ctx.currentTime + 1.5);

      var notes = [523.25,587.33,659.25,587.33,523.25,659.25,783.99,659.25,
                   587.33,659.25,698.46,659.25,587.33,523.25,493.88,523.25];
      var noteDur = 0.28;
      var step = 0;

      function playNote(freq, time, dur){
        var o1 = ctx.createOscillator();
        o1.type = 'square';
        o1.frequency.value = freq;
        var o2 = ctx.createOscillator();
        o2.type = 'triangle';
        o2.frequency.value = freq/2;
        var g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, time);
        g.gain.exponentialRampToValueAtTime(0.5, time + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, time + dur*0.95);
        o1.connect(g); o2.connect(g); g.connect(musicGain);
        o1.start(time); o2.start(time);
        o1.stop(time+dur); o2.stop(time+dur);
      }

      function scheduleLoop(){
        var startTime = ctx.currentTime + 0.05;
        for(var i=0;i<notes.length;i++){
          playNote(notes[i], startTime + i*noteDur, noteDur*0.9);
        }
        musicTimer = setTimeout(scheduleLoop, notes.length*noteDur*1000);
      }
      scheduleLoop();
    }

    function stopCircusTheme(){
      if(musicTimer){ clearTimeout(musicTimer); musicTimer = null; }
      if(musicGain) musicGain.gain.linearRampToValueAtTime(0, ctx.currentTime + 1);
    }

    // Button hover chime
    function playHoverChime(){
      if(!ctx) return;
      var o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(880, ctx.currentTime);
      o.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 0.12);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.22, ctx.currentTime + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.28);
      o.connect(g); g.connect(sfxGain);
      o.start(); o.stop(ctx.currentTime + 0.3);
    }

    function playClickPop(){
      if(!ctx) return;
      var o = ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.setValueAtTime(660, ctx.currentTime);
      o.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 0.18);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.3, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.2);
      o.connect(g); g.connect(sfxGain);
      o.start(); o.stop(ctx.currentTime + 0.2);
    }

    return {
      init: init,
      startCrowdAmbience: startCrowdAmbience,
      stopCrowdAmbience: stopCrowdAmbience,
      playCurtainWhoosh: playCurtainWhoosh,
      startCircusTheme: startCircusTheme,
      stopCircusTheme: stopCircusTheme,
      playHoverChime: playHoverChime,
      playClickPop: playClickPop
    };
  })();

  /* =========================================================
     PARTICLE FX (canvas) — stars, sparkles, confetti
  ========================================================= */
  var FX = (function(){
    var canvas = document.getElementById('fx-canvas');
    var ctx2d = canvas.getContext('2d');
    var particles = [];
    var running = false;
    var confettiColors = ['#E63946','#FFD23F','#1FA2FF','#7B2FF7','#2ECC71','#FF6FB5','#FFFFFF'];

    function resize(){
      canvas.width = canvas.clientWidth * devicePixelRatio;
      canvas.height = canvas.clientHeight * devicePixelRatio;
    }
    window.addEventListener('resize', resize);

    function spawnStar(){
      return {
        type:'star',
        x: Math.random()*canvas.width,
        y: Math.random()*canvas.height*0.7,
        r: (Math.random()*2+1)*devicePixelRatio,
        alpha: Math.random(),
        speed: Math.random()*0.02+0.01,
        dir: Math.random()>0.5?1:-1
      };
    }
    function spawnConfetti(){
      return {
        type:'confetti',
        x: Math.random()*canvas.width,
        y: -20,
        w: (Math.random()*6+4)*devicePixelRatio,
        h: (Math.random()*10+6)*devicePixelRatio,
        color: confettiColors[Math.floor(Math.random()*confettiColors.length)],
        vy: (Math.random()*0.6+0.4)*devicePixelRatio,
        vx: (Math.random()-0.5)*0.6*devicePixelRatio,
        rot: Math.random()*Math.PI*2,
        vr: (Math.random()-0.5)*0.1
      };
    }
    function spawnSparkle(){
      return {
        type:'sparkle',
        x: Math.random()*canvas.width,
        y: Math.random()*canvas.height,
        life: 0,
        maxLife: Math.random()*60+40,
        r: (Math.random()*2+1)*devicePixelRatio
      };
    }

    function init(){
      resize();
      particles = [];
      for(var i=0;i<50;i++) particles.push(spawnStar());
      for(var j=0;j<18;j++) particles.push(spawnSparkle());
    }

    var confettiBudget = 90;
    function tick(){
      if(!running) return;
      ctx2d.clearRect(0,0,canvas.width,canvas.height);

      if(confettiBudget > 0 && Math.random() < 0.6){
        particles.push(spawnConfetti());
        confettiBudget--;
      }

      for(var i=particles.length-1;i>=0;i--){
        var p = particles[i];
        if(p.type === 'star'){
          p.alpha += p.speed*p.dir;
          if(p.alpha<=0.1||p.alpha>=1) p.dir*=-1;
          ctx2d.beginPath();
          ctx2d.fillStyle = 'rgba(255,255,255,'+Math.max(0,Math.min(1,p.alpha))+')';
          ctx2d.arc(p.x,p.y,p.r,0,Math.PI*2);
          ctx2d.fill();
        } else if(p.type === 'sparkle'){
          p.life++;
          var t = p.life/p.maxLife;
          var a = Math.sin(t*Math.PI);
          ctx2d.save();
          ctx2d.globalAlpha = a;
          ctx2d.fillStyle = '#FFD23F';
          ctx2d.beginPath();
          ctx2d.moveTo(p.x, p.y-p.r*3);
          ctx2d.lineTo(p.x+p.r, p.y);
          ctx2d.lineTo(p.x, p.y+p.r*3);
          ctx2d.lineTo(p.x-p.r, p.y);
          ctx2d.closePath();
          ctx2d.fill();
          ctx2d.restore();
          if(p.life>=p.maxLife){
            particles[i] = spawnSparkle();
          }
        } else if(p.type === 'confetti'){
          p.x += p.vx; p.y += p.vy; p.rot += p.vr;
          ctx2d.save();
          ctx2d.translate(p.x,p.y);
          ctx2d.rotate(p.rot);
          ctx2d.fillStyle = p.color;
          ctx2d.fillRect(-p.w/2,-p.h/2,p.w,p.h);
          ctx2d.restore();
          if(p.y > canvas.height+30){
            particles.splice(i,1);
          }
        }
      }
      requestAnimationFrame(tick);
    }

    function start(){
      if(running) return;
      init();
      running = true;
      requestAnimationFrame(tick);
    }
    function stop(){ running = false; }

    return { start:start, stop:stop };
  })();

  /* =========================================================
     SEQUENCE ORCHESTRATION
  ========================================================= */
  var sceneBoot = document.getElementById('scene-boot');
  var sceneCurtain = document.getElementById('scene-curtain');
  var sceneStage = document.getElementById('scene-stage');
  var stageBg = document.getElementById('stage-bg');
  var messageWrap = document.getElementById('message-wrap');
  var typewriterEl = document.getElementById('typewriter-text');
  var inviteBlock = document.getElementById('invite-block');
  var footerCredit = document.getElementById('footer-credit');
  var enterBtn = document.getElementById('enter-btn');
  var bootTrigger = document.getElementById('boot-trigger');

  stageBg.style.backgroundImage = "url('assets/stage-bg.png')";

  var fullMessage = "Sejam muito bem-vindos ao Grande Circo Digital, minhas mais novas estrelas! Aqui, cada porta esconde um espetáculo, cada desafio rende aplausos e cada decisão pode transformar esta grande apresentação em uma comédia inesquecível ou em um desastre absolutamente hilário. Enquanto conseguirem continuar sorrindo, o show seguirá em frente, revelando atrações cada vez mais extraordinárias. Então levantem a cabeça, entrem no palco e façam o impossível, porque, neste circo, a cortina só se fecha quando vocês não conseguirem mais continuar.";

  function typewrite(el, text, speed, done){
    el.textContent = '';
    var cursor = document.createElement('span');
    cursor.className = 'cursor';
    cursor.textContent = '\u00A0';
    el.appendChild(cursor);
    var i = 0;
    var timer = setInterval(function(){
      cursor.insertAdjacentText('beforebegin', text.charAt(i));
      i++;
      if(i >= text.length){
        clearInterval(timer);
        cursor.remove();
        if(done) done();
      }
    }, speed);
  }

  function startExperience(){
    AudioEngine.init();
    AudioEngine.startCrowdAmbience();

    bootTrigger.style.pointerEvents = 'none';

    // Black screen with crowd ambience for ~2s
    setTimeout(function(){
      sceneBoot.classList.remove('active');
      sceneCurtain.classList.add('active');
      AudioEngine.startCircusTheme();

      // brief pause with curtains closed, then open
      setTimeout(function(){
        sceneCurtain.classList.add('opening');
        AudioEngine.playCurtainWhoosh();

        // reveal stage under the curtain as it opens
        setTimeout(function(){
          sceneStage.classList.add('active');
          if(!reducedMotion) FX.start();
        }, 900);

        // once curtain animation finishes, retire the curtain scene and start cinematic zoom
        setTimeout(function(){
          sceneCurtain.classList.remove('active');
          requestAnimationFrame(function(){
            stageBg.classList.add('zoomed');
          });
          footerCredit.classList.add('show');

          // after the zoom completes, reveal the message box
          setTimeout(function(){
            messageWrap.classList.add('show');
            typewrite(typewriterEl, fullMessage, 28, function(){
              setTimeout(function(){
                inviteBlock.classList.add('show');
              }, 300);
            });
          }, reducedMotion ? 300 : 6200);

        }, 2700);

      }, 900);

    }, 2000);
  }

  bootTrigger.addEventListener('click', startExperience);
  bootTrigger.addEventListener('keydown', function(e){
    if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); startExperience(); }
  });

  enterBtn.addEventListener('mouseenter', function(){ AudioEngine.playHoverChime(); });
  enterBtn.addEventListener('click', function(){ AudioEngine.playClickPop(); });

})();
