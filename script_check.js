
    // ใส่ลิงก์ Web App จาก Google Apps Script ตรงนี้
    // ตัวอย่าง: const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/xxxxxxxx/exec';
    const GOOGLE_SCRIPT_URL = 'PASTE_YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE';

    const candlesRow = document.getElementById('candlesRow');
    const blowBtn = document.getElementById('blowBtn');
    const resetBtn = document.getElementById('resetBtn');
    const countRange = document.getElementById('countRange');
    const sensitivity = document.getElementById('sensitivity');
    const micStatus = document.getElementById('micStatus');
    const modal = document.getElementById('modal');
    const closeModal = document.getElementById('closeModal');
    const confettiCanvas = document.getElementById('confettiCanvas');
    const cakeMessage = document.getElementById('cakeMessage');
    const giftForm = document.getElementById('giftForm');
    const giftInput = document.getElementById('giftInput');
    const giftStatus = document.getElementById('giftStatus');
    const submitGift = document.getElementById('submitGift');

    let candleCount = parseInt(countRange.value, 10) || 10;
    let candles = [];
    let micStream = null;
    let audioContext = null;
    let analyser = null;
    let listening = false;
    let rafId = null;

    function makeCandles(n){
      candlesRow.innerHTML = '';
      candles = [];

      for(let i = 0; i < n; i++){
        const c = document.createElement('div');
        c.className = 'candle';
        c.dataset.index = i;
        c.title = 'คลิกเพื่อดับ';

        const wick = document.createElement('div');
        wick.className = 'wick';

        const flame = document.createElement('div');
        flame.className = 'flame';

        const label = document.createElement('div');
        label.className = 'candle-label';
        label.textContent = i + 1;

        c.appendChild(wick);
        c.appendChild(flame);
        c.appendChild(label);
        c.addEventListener('click', () => extinguish(c));

        candlesRow.appendChild(c);
        candles.push(c);
      }

      updateCakeMessage();
    }

    function extinguish(candleEl){
      if(!candleEl || candleEl.classList.contains('out')) return;

      candleEl.classList.add('out');

      const smoke = document.createElement('div');
      smoke.style.position = 'absolute';
      smoke.style.top = '-6px';
      smoke.style.left = '50%';
      smoke.style.transform = 'translateX(-50%)';
      smoke.style.width = '22px';
      smoke.style.height = '22px';
      smoke.style.borderRadius = '50%';
      smoke.style.background = 'radial-gradient(circle at 30% 30%, rgba(120,120,120,.18), rgba(150,150,150,.06))';
      smoke.style.opacity = '.9';
      smoke.style.pointerEvents = 'none';
      smoke.style.transition = 'transform 900ms ease, opacity 900ms ease';
      candleEl.appendChild(smoke);

      requestAnimationFrame(() => {
        smoke.style.transform = 'translateX(-50%) translateY(-40px) scale(1.8)';
        smoke.style.opacity = '0';
      });

      setTimeout(() => smoke.remove(), 1100);
      checkAllOut();
    }

    function extinguishAll(){
      candles.forEach(c => extinguish(c));
    }

    function checkAllOut(){
      const outCount = candles.filter(c => c.classList.contains('out')).length;
      if(candles.length > 0 && outCount === candles.length){
        showCongratsModal();
      } else {
        updateCakeMessage();
      }
    }

    function updateCakeMessage(){
      const remain = candles.filter(c => !c.classList.contains('out')).length;
      if(remain === 0){
        cakeMessage.textContent = 'ขอให้มีความสุขมาก ๆ 🎉';
      } else if(remain <= 3){
        cakeMessage.textContent = `เหลือ ${remain} เล่ม — ใกล้แล้ว!`;
      } else {
        cakeMessage.textContent = `เหลือ ${remain} เล่ม — พยายามอีกนิดนะ!`;
      }
    }

    async function startListening(){
      if(listening) return;

      try{
        micStream = await navigator.mediaDevices.getUserMedia({audio:true, video:false});
      } catch(e){
        micStatus.textContent = 'ไมโครโฟน: ถูกปฏิเสธ/ไม่พร้อม';
        alert('ไม่สามารถเข้าถึงไมโครโฟนได้ — กรุณาอนุญาตหรือใช้การคลิกเทียนแทน');
        return;
      }

      audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const source = audioContext.createMediaStreamSource(micStream);
      analyser = audioContext.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = .6;
      source.connect(analyser);
      listening = true;
      micStatus.textContent = 'ไมโครโฟน: กำลังฟัง — เป่าเข้ามา!';
      animateListen();
    }

    function stopListening(){
      if(!listening) return;
      listening = false;
      if(rafId) cancelAnimationFrame(rafId);
      if(audioContext) audioContext.close();
      audioContext = null;
      if(micStream){
        micStream.getTracks().forEach(t => t.stop());
        micStream = null;
      }
      analyser = null;
      micStatus.textContent = 'ไมโครโฟน: หยุดฟัง';
      blowBtn.textContent = 'เป่า! (ใช้ไมโครโฟน)';
      blowBtn.style.background = '';
    }

    function animateListen(){
      const data = new Uint8Array(analyser.fftSize);
      const thresh = calcThreshold();

      function tick(){
        analyser.getByteTimeDomainData(data);
        let sum = 0;

        for(let i = 0; i < data.length; i++){
          const v = (data[i] - 128) / 128;
          sum += v * v;
        }

        const rms = Math.sqrt(sum / data.length);
        if(rms > thresh){
          extinguishAll();
          stopListening();
          return;
        }

        rafId = requestAnimationFrame(tick);
      }

      tick();
    }

    function calcThreshold(){
      const s = parseInt(sensitivity.value, 10) || 40;
      const mapped = (101 - s) / 200;
      return Math.max(.005, Math.min(.25, mapped));
    }

    function resetAll(){
      stopListening();
      makeCandles(candleCount);
      modal.classList.remove('show');
      modal.setAttribute('aria-hidden', 'true');
      confettiStop();
      giftInput.value = '';
      setGiftStatus('พิมพ์แล้วกดส่งได้เลย');
      micStatus.textContent = 'ไมโครโฟน: ยังไม่เชื่อมต่อ';
    }

    function showCongratsModal(){
      modal.classList.add('show');
      modal.setAttribute('aria-hidden', 'false');
      giftInput.focus();

      try{
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.value = 880;
        g.gain.value = .0001;
        o.connect(g);
        g.connect(ctx.destination);
        o.start();
        g.gain.exponentialRampToValueAtTime(.03, ctx.currentTime + .02);
        o.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + .35);
        g.gain.exponentialRampToValueAtTime(.00001, ctx.currentTime + 1.2);
        setTimeout(() => { o.stop(); ctx.close(); }, 1400);
      } catch(e){}

      confettiStart();
    }

    let confettiRunning = false;
    let confettiParticles = [];

    function confettiStart(){
      confettiCanvas.style.display = 'block';
      confettiCanvas.width = window.innerWidth;
      confettiCanvas.height = window.innerHeight;
      confettiRunning = true;
      confettiParticles = createParticles(120);
      confettiLoop();
    }

    function confettiStop(){
      confettiRunning = false;
      confettiCanvas.style.display = 'none';
    }

    function createParticles(n){
      const arr = [];
      for(let i = 0; i < n; i++){
        arr.push({
          x: Math.random() * confettiCanvas.width,
          y: -Math.random() * confettiCanvas.height * .5,
          vx: (Math.random() - .5) * 3,
          vy: 2 + Math.random() * 4,
          r: 6 + Math.random() * 8,
          rot: Math.random() * 360,
          rotSpeed: (Math.random() - .5) * 8,
          color: `hsl(${Math.floor(Math.random() * 360)}, 70%, 50%)`,
          life: 300 + Math.random() * 200
        });
      }
      return arr;
    }

    function confettiLoop(){
      const ctx = confettiCanvas.getContext('2d');

      function frame(){
        if(!confettiRunning){
          ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
          return;
        }

        ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
        confettiParticles.forEach(p => {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += .02;
          p.rot += p.rotSpeed;
          p.life--;

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot * Math.PI / 180);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * .6);
          ctx.restore();
        });

        confettiParticles = confettiParticles.filter(p => p.y < confettiCanvas.height + 50 && p.life > 0);
        if(confettiParticles.length < 80){
          confettiParticles = confettiParticles.concat(createParticles(40));
        }

        requestAnimationFrame(frame);
      }

      frame();
    }

    function setGiftStatus(text, type = ''){
      giftStatus.textContent = text;
      giftStatus.className = `gift-status ${type}`.trim();
    }

    async function sendGift(gift){
      if(!GOOGLE_SCRIPT_URL || GOOGLE_SCRIPT_URL.includes('PASTE_YOUR')){
        setGiftStatus('ยังไม่ได้ใส่ลิงก์ Google Apps Script ในไฟล์ index.html', 'error');
        return;
      }

      submitGift.disabled = true;
      setGiftStatus('กำลังส่ง...');

      try{
        const payload = new URLSearchParams({
          gift,
          pageUrl: location.href,
          sentAt: new Date().toLocaleString('th-TH'),
          userAgent: navigator.userAgent
        });

        await fetch(GOOGLE_SCRIPT_URL, {
          method: 'POST',
          mode: 'no-cors',
          body: payload
        });

        setGiftStatus('ส่งเข้าเมลเรียบร้อยแล้ว 🎁', 'ok');
        giftInput.value = '';
      } catch(error){
        setGiftStatus('ส่งไม่สำเร็จ ลองเช็กลิงก์ Apps Script อีกครั้ง', 'error');
      } finally {
        submitGift.disabled = false;
      }
    }

    blowBtn.addEventListener('click', async () => {
      if(!listening){
        await startListening();
        if(listening){
          blowBtn.textContent = 'หยุดฟัง';
          blowBtn.style.background = 'linear-gradient(180deg,#ffb4c3,#ff8aa0)';
        }
      } else {
        stopListening();
      }
    });

    resetBtn.addEventListener('click', () => {
      candleCount = parseInt(countRange.value, 10) || 8;
      resetAll();
    });

    countRange.addEventListener('input', () => {
      candleCount = parseInt(countRange.value, 10);
      resetAll();
    });

    closeModal.addEventListener('click', () => {
      modal.classList.remove('show');
      modal.setAttribute('aria-hidden', 'true');
      confettiStop();
    });

    giftForm.addEventListener('submit', event => {
      event.preventDefault();
      const gift = giftInput.value.trim();
      if(!gift){
        setGiftStatus('กรุณาพิมพ์สิ่งที่อยากได้ก่อนนะ', 'error');
        giftInput.focus();
        return;
      }
      sendGift(gift);
    });

    window.addEventListener('resize', () => {
      if(confettiCanvas.style.display !== 'none'){
        confettiCanvas.width = window.innerWidth;
        confettiCanvas.height = window.innerHeight;
      }
    });

    makeCandles(candleCount);
  