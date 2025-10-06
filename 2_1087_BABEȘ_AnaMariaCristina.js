const video = document.getElementById('video');
const playlist = document.getElementById('playlist');
let playlistItm =  document.querySelectorAll('#playlist li');
const fileInput = document.getElementById('fileInput');

let currentIndex = 0;
let isPlaying = false;

//fct pt a actualiza sursa 
function updateSrc(index){
    const newSrc = playlistItm[index].getAttribute('data-src');
    video.src = newSrc;
    video.play();
    isPlaying=true;
}

//1. trecere automata
video.addEventListener('ended', function(){
    currentIndex=(currentIndex+1)%playlistItm.length;
    updateSrc(currentIndex);
})

//3. modificare ordine + stergere + 1. navigare in playlist
function clickAndBtns(){
    playlistItm=document.querySelectorAll('#playlist li');
    playlistItm.forEach(function(item,index){
        //navigare playlist
        item.addEventListener('click', function(){
            currentIndex=index;
            updateSrc(currentIndex);
        })

        const upBtn = item.querySelector('.move-up');
        const downBtn = item.querySelector('.move-down');

        upBtn.replaceWith(upBtn.cloneNode(true));
        downBtn.replaceWith(downBtn.cloneNode(true));
        //inlocuim cu copii pt a evita problemele de functionare 
        //a btns originale atunci cand mutam/stergem

        const newUpBtn = item.querySelector('.move-up');
        const newDownBtn = item.querySelector('.move-down');

        //mutare in sus
        newUpBtn.addEventListener('click',function(){
            if(index>0){
                const prevItm = playlistItm[index-1];
                playlist.querySelector('ul').insertBefore(item, prevItm);
            }else{
                playlist.querySelector('ul').appendChild(item);
            }
            clickAndBtns();
            //apelam pt a actualiza events si ca btns sa funct corect
        })

        newDownBtn.addEventListener('click', function(){
            if(index<playlistItm.length-1){
                const nextItm = playlistItm[index+1];
                playlist.querySelector('ul').insertBefore(nextItm,item);
            }else{
                playlist.querySelector('ul').insertBefore(item,playlist.querySelector('ul').firstChild);
            }
            clickAndBtns();
        })

        //stergere 
        item.querySelector('.delete').addEventListener('click',function(){
            item.remove();
            clickAndBtns();
        })
    })
}

clickAndBtns();
//initializam events pt prima data(cand se incarca pagina)

//2. adaugare video prin input
fileInput.addEventListener('change', function(e){
    const file = e.target.files[0]
    if(file){
        const newVid = document.createElement('li');
        const videoSrc = URL.createObjectURL(file);
        newVid.setAttribute('data-src',videoSrc);
        //cream un nou elem de lista si o adresa temporara pt noul video
        newVid.textContent=file.name;

        const upBtn = document.createElement('button');
        upBtn.textContent='↑';
        upBtn.classList.add('move-up');
        const downBtn = document.createElement('button');
        downBtn.textContent='↓';
        downBtn.classList.add('move-down');
        const delBtn = document.createElement('button');
        delBtn.textContent='✖';
        delBtn.classList.add('delete');

        newVid.appendChild(upBtn);
        newVid.appendChild(downBtn);
        newVid.appendChild(delBtn);

        playlist.querySelector('ul').appendChild(newVid);
        playlistItm= playlist.querySelectorAll('li');

        clickAndBtns();

        newVid.addEventListener('click', function(){
            currentIndex = Array.from(playlistItm).indexOf(newVid);
            //convertim in array pt a folosi indexof
            updateSrc(currentIndex);
        })
    }
})

//5. video + ctrls semitransparente pe canvas
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

const canvasW =canvas.width;
const canvasH= canvas.height;
const ctrlsH = 40;

let isMuted = false;
let currentVol = video.volume;

//fct pt formatarea timpului in min:sec
function formatTime(time){
    const min=Math.floor(time/60);
    const sec=Math.floor(time%60);
    return('0'+min).slice(-2)+':'+('0'+sec).slice(-2);
}

function drawCtrls(){
    //bara de ctrls
    ctx.globalAlpha =0.5; //semitransparenta
    ctx.fillStyle ='#01253d';
    ctx.fillRect(0, canvasH-ctrlsH, canvasW, ctrlsH);

    //btns
    ctx.globalAlpha=0.7;
    ctx.fillStyle='#5ee2e9'
    //prev
    ctx.beginPath();
    ctx.moveTo(10,canvasH-ctrlsH/2+10);
    ctx.lineTo(10,canvasH-ctrlsH/2-10);
    ctx.lineWidth=4;
    ctx.strokeStyle='#5ee2e9';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(30,canvasH-ctrlsH/2+10);
    ctx.lineTo(10,canvasH-ctrlsH/2);
    ctx.lineTo(30,canvasH-ctrlsH/2-10);
    ctx.closePath();
    ctx.fill();

    //play/pause
    if(isPlaying){
        //pause
        ctx.fillRect(50,canvasH-ctrlsH/2-10,8,20);
        ctx.fillRect(65,canvasH-ctrlsH/2-10,8,20);
    } else{
        ctx.beginPath();
        ctx.moveTo(50,canvasH-ctrlsH/2-10);
        ctx.lineTo(70,canvasH-ctrlsH/2);
        ctx.lineTo(50,canvasH-ctrlsH/2+10);
        ctx.closePath();
        ctx.fill();
    }

    //next
    ctx.beginPath();
    ctx.moveTo(90,canvasH-ctrlsH/2-10);
    ctx.lineTo(110,canvasH-ctrlsH/2);
    ctx.lineTo(90,canvasH-ctrlsH/2+10);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(110,canvasH-ctrlsH/2+10);
    ctx.lineTo(110,canvasH-ctrlsH/2-10);
    ctx.lineWidth=4;
    ctx.strokeStyle='#5ee2e9';
    ctx.stroke();

    //min:sec
    const currentTime=video.currentTime;
    const duration=video.duration;
    ctx.fillStyle='white';
    ctx.font='11px Arial';
    ctx.fillText(formatTime(currentTime)+' / '+formatTime(duration),150,canvasH-ctrlsH/2+15);

    //progress bar
    ctx.fillStyle='black'
    ctx.fillRect(150,canvasH-ctrlsH/2-5,400,10);
    ctx.fillStyle='#5ee2e9';
    const progress =(video.currentTime/video.duration)*400;
    ctx.fillRect(150,canvasH-ctrlsH/2-5,progress,10);

    //semn volum
    ctx.beginPath();
    ctx.moveTo(580,canvasH-ctrlsH/2+5);
    ctx.lineTo(580,canvasH-ctrlsH/2-5);
    ctx.lineWidth=5;
    ctx.strokeStyle='#5ee2e9';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(590,canvasH-ctrlsH/2+10);
    ctx.lineTo(578,canvasH-ctrlsH/2);
    ctx.lineTo(590,canvasH-ctrlsH/2-10);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(593,canvasH-ctrlsH/2+3);
    ctx.lineTo(593,canvasH-ctrlsH/2-3);
    ctx.lineWidth=2;
    ctx.strokeStyle='#5ee2e9';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(597,canvasH-ctrlsH/2+6);
    ctx.lineTo(597,canvasH-ctrlsH/2-6);
    ctx.lineWidth=2;
    ctx.strokeStyle='#5ee2e9';
    ctx.stroke(); 
    ctx.beginPath();
    ctx.moveTo(601,canvasH-ctrlsH/2+9);
    ctx.lineTo(601,canvasH-ctrlsH/2-9);
    ctx.lineWidth=2;
    ctx.strokeStyle='#5ee2e9';
    ctx.stroke();

    if(isMuted){
        ctx.globalAlpha=1.0;
        ctx.beginPath();
        ctx.moveTo(578,canvasH-ctrlsH/2+12);
        ctx.lineTo(603,canvasH-ctrlsH/2-12);
        ctx.lineWidth=4;
        ctx.strokeStyle='black';
        ctx.stroke();
    }

    ctx.globalAlpha=0.7;

    //bara volum
    ctx.fillStyle='white'
    ctx.fillRect(610,canvasH-ctrlsH/2-5,100,10);
    ctx.fillStyle='#5ee2e9';
    ctx.fillRect(610,canvasH-ctrlsH/2-5,video.volume*100,10);

    ctx.globalAlpha=1.0;
}

function updateCanvas(){
    ctx.clearRect(0,0,canvasW,canvasH);
    ctx.drawImage(video, 0,0,canvasW,canvasH);
    drawCtrls();
    requestAnimationFrame(updateCanvas); //pt a se actualiza continuu
}

//cream vid temporar pt extragere cadru pt preview (6.)
let tempVid=document.createElement('video');
tempVid.muted=true;

//fct pt sincronizare tempVid
function syncTempVid(){
    tempVid.src=video.src;
}

window.onload = function(){
    video.addEventListener('loadeddata',function(){
        ctx.drawImage(video,0,0,canvasW,canvasH);
        //"thumbnail"
        syncTempVid();
    })
    video.addEventListener('canplaythrough',function(){
        updateCanvas();
    })
    syncTempVid();
}

//5.
const prevBtnX = 10;
const prevBtnY = canvasH-ctrlsH/2-20;
const prevBtnW = 30;
const prevBtnH = 40;

const playBtnX = 50;
const playBtnY =canvasH-ctrlsH/2-20;
const playBtnW = 30;
const playBtnH = 40;

const nextBtnX = 90;
const nextBtnY = canvasH-ctrlsH/2-20;
const nextBtnW = 30;
const nextBtnH = 40;

const progressBarX = 150;
const progressBarY = canvasH-ctrlsH/2-5;
const progressBarW = 400;
const progressBarH = 10;

const mutX = 580;
const mutY = canvasH-ctrlsH/2-10
const mutW = 25;
const mutH = 40;

const volX = 610;
const volY = canvasH-ctrlsH/2-5;
const volW = 100;
const volH = 10;


canvas.addEventListener('click',function(e){
    const rect = this.getBoundingClientRect();
    const x = e.clientX-rect.left;
    const y = e.clientY-rect.top;

    //click prev
    if(x>=prevBtnX && x<=prevBtnX+prevBtnW &&
        y>=prevBtnY && y<=prevBtnY+prevBtnH)
    {
        currentIndex=(currentIndex-1+playlistItm.length)%playlistItm.length;
        updateSrc(currentIndex);
    }

    //click play
    if(x>=playBtnX && x<=playBtnX+playBtnW &&
        y>=playBtnY && y<=playBtnY+playBtnH ||
        y<canvasH-ctrlsH)
    {
        if(video.paused){
            video.play();
            isPlaying=true;
        }else{
            video.pause();
            isPlaying=false;
        }
    }

    //click next
    if(x>=nextBtnX && x<=nextBtnX+nextBtnW &&
        y>=nextBtnY && y<=nextBtnY+nextBtnH)
    {
        currentIndex=(currentIndex+1)%playlistItm.length;
        updateSrc(currentIndex);
    }

    //click progress bar
    if(x>=progressBarX && x<=progressBarX+progressBarW &&
        y>=progressBarY && y<=progressBarY+progressBarH)
    {
        const newTime = ((x-progressBarX)/progressBarW)*video.duration;
        video.currentTime=newTime;
        if(video.paused){
            video.play();
            isPlaying=true;
        }
    }

    //click semn volum
    if(x>=mutX && x<=mutX+mutW &&
        y>=mutY && y<=mutY+mutH)
    {
        if(isMuted){
            video.volume=currentVol;
            isMuted=false;
        }else{
            currentVol=video.volume;
            video.volume=0;
            isMuted=true;
        }
    }    

    //click bara volum
    if(x>=volX && x<=volX+volW &&
        y>=volY && y<=volY+volH)
    {
        const newVol = (x-volX)/volW;
        video.volume=Math.min(Math.max(newVol,0),1);

        if(video.volume>0 && isMuted){
            isMuted=false;
        }
    }
})

//6. preview cadru
const previewW=160;
const previewH=90;

//cream canvas pt preview
let previewCanvas= document.createElement('canvas');
let previewCtx = previewCanvas.getContext('2d');
previewCanvas.width=previewW;
previewCanvas.height=previewH;
previewCanvas.style.position='absolute';
previewCanvas.style.display='none';
document.body.appendChild(previewCanvas);

canvas.addEventListener('mousemove',function(e){
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX-rect.left;
    const y = e.clientY-rect.top;

    //cursorul pe progress
    if(x>=progressBarX && x<=progressBarX+progressBarW &&
        y>=progressBarY && y<=progressBarY+progressBarH)
    {
        const progress = (x-progressBarX)/progressBarW;
        const previewTime = progress*video.duration;
        tempVid.currentTime=previewTime;
        //ajustam timpul pt cadrul ce va fi previzualizat

        //afisam preview
        previewCanvas.style.display='block';
        previewCanvas.style.left=(rect.left + x- previewW/2)+'px';
        previewCanvas.style.top=(rect.top + canvasH-ctrlsH -previewH-10)+'px';

        //video a sarit la o noua poz
        tempVid.onseeked=function(){
            previewCtx.clearRect(0,0,previewW,previewH);
            previewCtx.drawImage(tempVid,0,0,tempVid.videoWidth,tempVid.videoHeight,
                0,0,previewW,previewH);
            previewCtx.fillStyle='white';
            previewCtx.font='12px Arial';
            previewCtx.fillText(formatTime(tempVid.currentTime)+' / '+formatTime(tempVid.duration),previewW/2-33,previewH);
        }
    }else{
        previewCanvas.style.display='none';
    }
})

//preview dispare
canvas.addEventListener('mouseout',function(){
    previewCanvas.style.display='none';
})