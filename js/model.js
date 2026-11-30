/* Carga e inferencia del modelo exportado por Teachable Machine. */
class GestureModel {
  constructor(){this.model=null;this.webcam=null;}
  async load(source){
    const base=(source.trim()||'https://teachablemachine.withgoogle.com/models/MEJ7nGwnv/').replace(/\/?$/,'/');
    if(source.trim()&&!/^https:\/\/teachablemachine\.withgoogle\.com\/models\/[\w-]+\/$/.test(base)) throw new Error('Usa una URL válida de Teachable Machine.');
    if(!window.tmImage) throw new Error('No se pudieron cargar las librerías de IA.');
    this.model=await tmImage.load(base+'model.json',base+'metadata.json');
    const labels=this.model.getClassLabels().map(x=>x.trim().toLowerCase());
    if(labels.length!==3||!['piedra','papel','tijera'].every(x=>labels.includes(x))) throw new Error('El modelo debe tener las clases Piedra, Papel y Tijera.');
  }
  async start(){this.webcam=new tmImage.Webcam(320,320,true);await this.webcam.setup();await this.webcam.play();return this.webcam.canvas;}
  async predict(){this.webcam.update();return this.model.predict(this.webcam.canvas);}
  stop(){if(this.webcam){this.webcam.stop();this.webcam=null;}}
}