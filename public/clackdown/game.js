/* Made from games-src/clackdown by npm run build:clackdown: change it there. Contains three.js (MIT, threejs.org/license). */
var p0=Object.defineProperty;var m0=(i,e)=>{for(var t in e)p0(i,t,{get:e[t],enumerable:!0})};var Cf=0,du=1,Pf=2;var Ps=1,If=2,Rr=3,is=0,Gt=1,_n=2,Pi=0,Cr=1,za=2,fu=3,pu=4,Lf=5;var Is=100,Df=101,Nf=102,Uf=103,Ff=104,Of=200,Bf=201,kf=202,zf=203,mu=204,gu=205,Hf=206,Gf=207,Vf=208,Wf=209,Xf=210,qf=211,$f=212,Yf=213,Zf=214,ul=0,dl=1,fl=2,hr=3,pl=4,ml=5,gl=6,xl=7,Wl=0,Jf=1,Kf=2,di=0,Ha=1,Ga=2,Va=3,Wa=4,Xa=5,qa=6,$a=7;var xu=300,Ii=301,ss=302,Ya=303,Za=304,_l=1e3,oi=1001,vl=1002,Dt=1003,Xl=1004;var _u=1005;var gn=1006,jf=1007;var Ls=1008;var wn=1009,vu=1010,yu=1011,Pr=1012,ql=1013,jn=1014,vn=1015,Yt=1016,$l=1017,Yl=1018,Ds=1020,bu=35902,Mu=35899,Su=1021,wu=1022,Qn=1023,ci=1026,fi=1027,Zl=1028,Jl=1029,rs=1030,Kl=1031;var jl=1033,Ja=33776,Ka=33777,ja=33778,Qa=33779,Ql=35840,ec=35841,tc=35842,nc=35843,ic=36196,sc=37492,rc=37496,ac=37488,oc=37489,eo=37490,lc=37491,cc=37808,hc=37809,uc=37810,dc=37811,fc=37812,pc=37813,mc=37814,gc=37815,xc=37816,_c=37817,vc=37818,yc=37819,bc=37820,Mc=37821,Sc=36492,wc=36494,Tc=36495,Ec=36283,Ac=36284,to=36285,Rc=36286;var ca=2300,yl=2301,cl=2302,Kh=2303,jh=2400,Qh=2401,eu=2402;var Qf=3200;var no=0,ep=1,Li="",$t="srgb",ha="srgb-linear",ua="linear",_t="srgb";var hl=7680;var tp=519,np=512,ip=513,sp=514,Tu=515,rp=516,ap=517,Eu=518,Au=519,op=35044;var Ru="300 es",kn=2e3,ur=2001;function g0(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}var x0={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(x0.Float16Array=Float16Array);function _0(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function da(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function lp(){let i=da("canvas");return i.style.display="block",i}var Vd={},dr=null;function Cu(...i){let e="THREE."+i.shift();dr?dr("log",e,...i):console.log(e,...i)}function cp(i){let e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function He(...i){i=cp(i);let e="THREE."+i.shift();if(dr)dr("warn",e,...i);else{let t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function We(...i){i=cp(i);let e="THREE."+i.shift();if(dr)dr("error",e,...i);else{let t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function li(...i){let e=i.join(" ");e in Vd||(Vd[e]=!0,He(...i))}function hp(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var up={[ul]:ul,[fl]:gl,[pl]:pl,[hr]:ml,[dl]:dl,[gl]:fl,[xl]:xl,[ml]:hr},hi=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},nn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Wd=1234567,ra=Math.PI/180,fr=180/Math.PI;function Ns(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(nn[i&255]+nn[i>>8&255]+nn[i>>16&255]+nn[i>>24&255]+"-"+nn[e&255]+nn[e>>8&255]+"-"+nn[e>>16&15|64]+nn[e>>24&255]+"-"+nn[t&63|128]+nn[t>>8&255]+"-"+nn[t>>16&255]+nn[t>>24&255]+nn[n&255]+nn[n>>8&255]+nn[n>>16&255]+nn[n>>24&255]).toLowerCase()}function st(i,e,t){return Math.max(e,Math.min(t,i))}function Pu(i,e){return(i%e+e)%e}function v0(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function y0(i,e,t){return i!==e?(t-i)/(e-i):0}function aa(i,e,t){return(1-t)*i+t*e}function b0(i,e,t,n){return aa(i,e,1-Math.exp(-t*n))}function M0(i,e=1){return e-Math.abs(Pu(i,e*2)-e)}function S0(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function w0(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function T0(i,e){return i+Math.floor(Math.random()*(e-i+1))}function E0(i,e){return i+Math.random()*(e-i)}function A0(i){return i*(.5-Math.random())}function R0(i){i!==void 0&&(Wd=i);let e=Wd+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function C0(i){return i*ra}function P0(i){return i*fr}function I0(i){return i>0&&Number.isInteger(i)&&2**Math.round(Math.log2(i))===i}function L0(i){return Math.pow(2,Math.ceil(Math.log2(i)))}function io(i){return Math.pow(2,Math.floor(Math.log2(i)))}function D0(i,e,t,n,s){let r=Math.cos,a=Math.sin,o=r(t/2),l=a(t/2),c=r((e+n)/2),h=a((e+n)/2),d=r((e-n)/2),u=a((e-n)/2),f=r((n-e)/2),p=a((n-e)/2);switch(s){case"XYX":i.set(o*h,l*d,l*u,o*c);break;case"YZY":i.set(l*u,o*h,l*d,o*c);break;case"ZXZ":i.set(l*d,l*u,o*h,o*c);break;case"XZX":i.set(o*h,l*p,l*f,o*c);break;case"YXY":i.set(l*f,o*h,l*p,o*c);break;case"ZYZ":i.set(l*p,l*f,o*h,o*c);break;default:He("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Iu(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function dp(i,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return i;let t=Iu(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/t,-1)}function fp(i,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return i;let t=Iu(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*t)}var Tn={DEG2RAD:ra,RAD2DEG:fr,generateUUID:Ns,clamp:st,euclideanModulo:Pu,mapLinear:v0,inverseLerp:y0,lerp:aa,damp:b0,pingpong:M0,smoothstep:S0,smootherstep:w0,randInt:T0,randFloat:E0,randFloatSpread:A0,seededRandom:R0,degToRad:C0,radToDeg:P0,isPowerOfTwo:I0,ceilPowerOfTwo:L0,floorPowerOfTwo:io,setQuaternionFromProperEuler:D0,normalize:fp,denormalize:dp},te=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=st(this.x,e.x,t.x),this.y=st(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=st(this.x,e,t),this.y=st(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(st(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(st(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Mn=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let l=n[s+0],c=n[s+1],h=n[s+2],d=n[s+3],u=r[a+0],f=r[a+1],p=r[a+2],_=r[a+3];if(d!==_||l!==u||c!==f||h!==p){let m=l*u+c*f+h*p+d*_;m<0&&(u=-u,f=-f,p=-p,_=-_,m=-m);let g=1-o;if(m<.9995){let v=Math.acos(m),T=Math.sin(v);g=Math.sin(g*v)/T,o=Math.sin(o*v)/T,l=l*g+u*o,c=c*g+f*o,h=h*g+p*o,d=d*g+_*o}else{l=l*g+u*o,c=c*g+f*o,h=h*g+p*o,d=d*g+_*o;let v=1/Math.sqrt(l*l+c*c+h*h+d*d);l*=v,c*=v,h*=v,d*=v}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=d}static multiplyQuaternionsFlat(e,t,n,s,r,a){let o=n[s],l=n[s+1],c=n[s+2],h=n[s+3],d=r[a],u=r[a+1],f=r[a+2],p=r[a+3];return e[t]=o*p+h*d+l*f-c*u,e[t+1]=l*p+h*u+c*d-o*f,e[t+2]=c*p+h*f+o*u-l*d,e[t+3]=h*p-o*d-l*u-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(s/2),d=o(r/2),u=l(n/2),f=l(s/2),p=l(r/2);switch(a){case"XYZ":this._x=u*h*d+c*f*p,this._y=c*f*d-u*h*p,this._z=c*h*p+u*f*d,this._w=c*h*d-u*f*p;break;case"YXZ":this._x=u*h*d+c*f*p,this._y=c*f*d-u*h*p,this._z=c*h*p-u*f*d,this._w=c*h*d+u*f*p;break;case"ZXY":this._x=u*h*d-c*f*p,this._y=c*f*d+u*h*p,this._z=c*h*p+u*f*d,this._w=c*h*d-u*f*p;break;case"ZYX":this._x=u*h*d-c*f*p,this._y=c*f*d+u*h*p,this._z=c*h*p-u*f*d,this._w=c*h*d+u*f*p;break;case"YZX":this._x=u*h*d+c*f*p,this._y=c*f*d+u*h*p,this._z=c*h*p-u*f*d,this._w=c*h*d-u*f*p;break;case"XZY":this._x=u*h*d-c*f*p,this._y=c*f*d-u*h*p,this._z=c*h*p+u*f*d,this._w=c*h*d+u*f*p;break;default:He("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],h=t[6],d=t[10],u=n+o+d;if(u>0){let f=.5/Math.sqrt(u+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(a-s)*f}else if(n>o&&n>d){let f=2*Math.sqrt(1+n-o-d);this._w=(h-l)/f,this._x=.25*f,this._y=(s+a)/f,this._z=(r+c)/f}else if(o>d){let f=2*Math.sqrt(1+o-n-d);this._w=(r-c)/f,this._x=(s+a)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+d-n-o);this._w=(a-s)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(st(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,h=t._w;return this._x=n*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-s*o,this._w=a*h-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let l=1-t;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,t=Math.sin(t*c)/h,this._x=this._x*l+n*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this._onChangeCallback()}else this._x=this._x*l+n*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},D=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Xd.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Xd.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*n),h=2*(o*t-r*s),d=2*(r*n-a*t);return this.x=t+l*c+a*d-o*h,this.y=n+l*h+o*c-r*d,this.z=s+l*d+r*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=st(this.x,e.x,t.x),this.y=st(this.y,e.y,t.y),this.z=st(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=st(this.x,e,t),this.y=st(this.y,e,t),this.z=st(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(st(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Eh.copy(this).projectOnVector(e),this.sub(Eh)}reflect(e){return this.sub(Eh.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(st(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Eh=new D,Xd=new Mn,Ze=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,s,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c)}set(e,t,n,s,r,a,o,l,c){let h=this.elements;return h[0]=e,h[1]=s,h[2]=o,h[3]=t,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],d=n[7],u=n[2],f=n[5],p=n[8],_=s[0],m=s[3],g=s[6],v=s[1],T=s[4],S=s[7],E=s[2],y=s[5],x=s[8];return r[0]=a*_+o*v+l*E,r[3]=a*m+o*T+l*y,r[6]=a*g+o*S+l*x,r[1]=c*_+h*v+d*E,r[4]=c*m+h*T+d*y,r[7]=c*g+h*S+d*x,r[2]=u*_+f*v+p*E,r[5]=u*m+f*T+p*y,r[8]=u*g+f*S+p*x,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return t*a*h-t*o*c-n*r*h+n*o*l+s*r*c-s*a*l}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],d=h*a-o*c,u=o*l-h*r,f=c*r-a*l,p=t*d+n*u+s*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let _=1/p;return e[0]=d*_,e[1]=(s*c-h*n)*_,e[2]=(o*n-s*a)*_,e[3]=u*_,e[4]=(h*t-s*l)*_,e[5]=(s*r-o*t)*_,e[6]=f*_,e[7]=(n*l-c*t)*_,e[8]=(a*t-n*r)*_,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return li("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Ah.makeScale(e,t)),this}rotate(e){return li("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Ah.makeRotation(-e)),this}translate(e,t){return li("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Ah.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Ah=new Ze,qd=new Ze().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),$d=new Ze().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function N0(){let i={enabled:!0,workingColorSpace:ha,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===_t&&(s.r=Ti(s.r),s.g=Ti(s.g),s.b=Ti(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===_t&&(s.r=cr(s.r),s.g=cr(s.g),s.b=cr(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Li?ua:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[ha]:{primaries:e,whitePoint:n,transfer:ua,toXYZ:qd,fromXYZ:$d,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:$t},outputColorSpaceConfig:{drawingBufferColorSpace:$t}},[$t]:{primaries:e,whitePoint:n,transfer:_t,toXYZ:qd,fromXYZ:$d,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:$t}}}),i}var lt=N0();function Ti(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function cr(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Zs,bl=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Zs===void 0&&(Zs=da("canvas")),Zs.width=e.width,Zs.height=e.height;let s=Zs.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=Zs}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=da("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Ti(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Ti(t[n]/255)*255):t[n]=Ti(t[n]);return{data:t,width:e.width,height:e.height}}else return He("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},U0=0,pr=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:U0++}),this.uuid=Ns(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Rh(s[a].image)):r.push(Rh(s[a]))}else r=Rh(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function Rh(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?bl.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(He("Texture: Unable to serialize Texture."),{})}var F0=0,Ch=new D,xn=class i extends hi{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=oi,s=oi,r=gn,a=Ls,o=Qn,l=wn,c=i.DEFAULT_ANISOTROPY,h=Li){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:F0++}),this.uuid=Ns(),this.name="",this.source=new pr(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new te(0,0),this.repeat=new te(1,1),this.center=new te(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ze,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Ch).x}get height(){return this.source.getSize(Ch).y}get depth(){return this.source.getSize(Ch).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){He(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){He(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==xu)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case _l:e.x=e.x-Math.floor(e.x);break;case oi:e.x=e.x<0?0:1;break;case vl:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case _l:e.y=e.y-Math.floor(e.y);break;case oi:e.y=e.y<0?0:1;break;case vl:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};xn.DEFAULT_IMAGE=null;xn.DEFAULT_MAPPING=xu;xn.DEFAULT_ANISOTROPY=1;var St=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,s=1){this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=st(e.w,-1,1);this.w=2*Math.acos(t);let n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,l=e.elements,c=l[0],h=l[4],d=l[8],u=l[1],f=l[5],p=l[9],_=l[2],m=l[6],g=l[10];if(Math.abs(h-u)<.01&&Math.abs(d-_)<.01&&Math.abs(p-m)<.01){if(Math.abs(h+u)<.1&&Math.abs(d+_)<.1&&Math.abs(p+m)<.1&&Math.abs(c+f+g-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let T=(c+1)/2,S=(f+1)/2,E=(g+1)/2,y=(h+u)/4,x=(d+_)/4,w=(p+m)/4;return T>S&&T>E?T<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(T),s=y/n,r=x/n):S>E?S<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(S),n=y/s,r=w/s):E<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(E),n=x/r,s=w/r),this.set(n,s,r,t),this}let v=Math.sqrt((m-p)*(m-p)+(d-_)*(d-_)+(u-h)*(u-h));return Math.abs(v)<.001&&(v=1),this.x=(m-p)/v,this.y=(d-_)/v,this.z=(u-h)/v,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=st(this.x,e.x,t.x),this.y=st(this.y,e.y,t.y),this.z=st(this.z,e.z,t.z),this.w=st(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=st(this.x,e,t),this.y=st(this.y,e,t),this.z=st(this.z,e,t),this.w=st(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(st(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Ml=class extends hi{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:gn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new St(0,0,e,t),this.scissorTest=!1,this.viewport=new St(0,0,e,t),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new xn({width:e,height:t,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:gn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,a=this.textures.length;r<a;r++){let o=this.textures[r],l=o.images?o.images[0]:o.image;l.width=e,l.height=t,l.depth=n,o.isData3DTexture!==!0&&(o.isArrayTexture=l.depth>1)}let s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=e,s.image.height=t,s.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new pr(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ot=class extends Ml{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},fa=class extends xn{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Dt,this.minFilter=Dt,this.wrapR=oi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Sl=class extends xn{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Dt,this.minFilter=Dt,this.wrapR=oi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var mt=class i{static{this.prototype.isMatrix4=!0}constructor(e,t,n,s,r,a,o,l,c,h,d,u,f,p,_,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c,h,d,u,f,p,_,m)}set(e,t,n,s,r,a,o,l,c,h,d,u,f,p,_,m){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=s,g[1]=r,g[5]=a,g[9]=o,g[13]=l,g[2]=c,g[6]=h,g[10]=d,g[14]=u,g[3]=f,g[7]=p,g[11]=_,g[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,s=1/Js.setFromMatrixColumn(e,0).length(),r=1/Js.setFromMatrixColumn(e,1).length(),a=1/Js.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),d=Math.sin(r);if(e.order==="XYZ"){let u=a*h,f=a*d,p=o*h,_=o*d;t[0]=l*h,t[4]=-l*d,t[8]=c,t[1]=f+p*c,t[5]=u-_*c,t[9]=-o*l,t[2]=_-u*c,t[6]=p+f*c,t[10]=a*l}else if(e.order==="YXZ"){let u=l*h,f=l*d,p=c*h,_=c*d;t[0]=u+_*o,t[4]=p*o-f,t[8]=a*c,t[1]=a*d,t[5]=a*h,t[9]=-o,t[2]=f*o-p,t[6]=_+u*o,t[10]=a*l}else if(e.order==="ZXY"){let u=l*h,f=l*d,p=c*h,_=c*d;t[0]=u-_*o,t[4]=-a*d,t[8]=p+f*o,t[1]=f+p*o,t[5]=a*h,t[9]=_-u*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){let u=a*h,f=a*d,p=o*h,_=o*d;t[0]=l*h,t[4]=p*c-f,t[8]=u*c+_,t[1]=l*d,t[5]=_*c+u,t[9]=f*c-p,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){let u=a*l,f=a*c,p=o*l,_=o*c;t[0]=l*h,t[4]=_-u*d,t[8]=p*d+f,t[1]=d,t[5]=a*h,t[9]=-o*h,t[2]=-c*h,t[6]=f*d+p,t[10]=u-_*d}else if(e.order==="XZY"){let u=a*l,f=a*c,p=o*l,_=o*c;t[0]=l*h,t[4]=-d,t[8]=c*h,t[1]=u*d+_,t[5]=a*h,t[9]=f*d-p,t[2]=p*d-f,t[6]=o*h,t[10]=_*d+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(O0,e,B0)}lookAt(e,t,n){let s=this.elements;return Rn.subVectors(e,t),Rn.lengthSq()===0&&(Rn.z=1),Rn.normalize(),qi.crossVectors(n,Rn),qi.lengthSq()===0&&(Math.abs(n.z)===1?Rn.x+=1e-4:Rn.z+=1e-4,Rn.normalize(),qi.crossVectors(n,Rn)),qi.normalize(),Uo.crossVectors(Rn,qi),s[0]=qi.x,s[4]=Uo.x,s[8]=Rn.x,s[1]=qi.y,s[5]=Uo.y,s[9]=Rn.y,s[2]=qi.z,s[6]=Uo.z,s[10]=Rn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],d=n[5],u=n[9],f=n[13],p=n[2],_=n[6],m=n[10],g=n[14],v=n[3],T=n[7],S=n[11],E=n[15],y=s[0],x=s[4],w=s[8],N=s[12],R=s[1],C=s[5],F=s[9],P=s[13],k=s[2],L=s[6],z=s[10],U=s[14],X=s[3],H=s[7],Y=s[11],re=s[15];return r[0]=a*y+o*R+l*k+c*X,r[4]=a*x+o*C+l*L+c*H,r[8]=a*w+o*F+l*z+c*Y,r[12]=a*N+o*P+l*U+c*re,r[1]=h*y+d*R+u*k+f*X,r[5]=h*x+d*C+u*L+f*H,r[9]=h*w+d*F+u*z+f*Y,r[13]=h*N+d*P+u*U+f*re,r[2]=p*y+_*R+m*k+g*X,r[6]=p*x+_*C+m*L+g*H,r[10]=p*w+_*F+m*z+g*Y,r[14]=p*N+_*P+m*U+g*re,r[3]=v*y+T*R+S*k+E*X,r[7]=v*x+T*C+S*L+E*H,r[11]=v*w+T*F+S*z+E*Y,r[15]=v*N+T*P+S*U+E*re,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],d=e[6],u=e[10],f=e[14],p=e[3],_=e[7],m=e[11],g=e[15],v=l*f-c*u,T=o*f-c*d,S=o*u-l*d,E=a*f-c*h,y=a*u-l*h,x=a*d-o*h;return t*(_*v-m*T+g*S)-n*(p*v-m*E+g*y)+s*(p*T-_*E+g*x)-r*(p*S-_*y+m*x)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[1],a=e[5],o=e[9],l=e[2],c=e[6],h=e[10];return t*(a*h-o*c)-n*(r*h-o*l)+s*(r*c-a*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],d=e[9],u=e[10],f=e[11],p=e[12],_=e[13],m=e[14],g=e[15],v=t*o-n*a,T=t*l-s*a,S=t*c-r*a,E=n*l-s*o,y=n*c-r*o,x=s*c-r*l,w=h*_-d*p,N=h*m-u*p,R=h*g-f*p,C=d*m-u*_,F=d*g-f*_,P=u*g-f*m,k=v*P-T*F+S*C+E*R-y*N+x*w;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let L=1/k;return e[0]=(o*P-l*F+c*C)*L,e[1]=(s*F-n*P-r*C)*L,e[2]=(_*x-m*y+g*E)*L,e[3]=(u*y-d*x-f*E)*L,e[4]=(l*R-a*P-c*N)*L,e[5]=(t*P-s*R+r*N)*L,e[6]=(m*S-p*x-g*T)*L,e[7]=(h*x-u*S+f*T)*L,e[8]=(a*F-o*R+c*w)*L,e[9]=(n*R-t*F-r*w)*L,e[10]=(p*y-_*S+g*v)*L,e[11]=(d*S-h*y-f*v)*L,e[12]=(o*N-a*C-l*w)*L,e[13]=(t*C-n*N+s*w)*L,e[14]=(_*T-p*E-m*v)*L,e[15]=(h*E-d*T+u*v)*L,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,l=e.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+n,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,h=a+a,d=o+o,u=r*c,f=r*h,p=r*d,_=a*h,m=a*d,g=o*d,v=l*c,T=l*h,S=l*d,E=n.x,y=n.y,x=n.z;return s[0]=(1-(_+g))*E,s[1]=(f+S)*E,s[2]=(p-T)*E,s[3]=0,s[4]=(f-S)*y,s[5]=(1-(u+g))*y,s[6]=(m+v)*y,s[7]=0,s[8]=(p+T)*x,s[9]=(m-v)*x,s[10]=(1-(u+_))*x,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let a=Js.set(s[0],s[1],s[2]).length(),o=Js.set(s[4],s[5],s[6]).length(),l=Js.set(s[8],s[9],s[10]).length();r<0&&(a=-a),Yn.copy(this);let c=1/a,h=1/o,d=1/l;return Yn.elements[0]*=c,Yn.elements[1]*=c,Yn.elements[2]*=c,Yn.elements[4]*=h,Yn.elements[5]*=h,Yn.elements[6]*=h,Yn.elements[8]*=d,Yn.elements[9]*=d,Yn.elements[10]*=d,t.setFromRotationMatrix(Yn),n.x=a,n.y=o,n.z=l,this}makePerspective(e,t,n,s,r,a,o=kn,l=!1){let c=this.elements,h=2*r/(t-e),d=2*r/(n-s),u=(t+e)/(t-e),f=(n+s)/(n-s),p,_;if(l)p=r/(a-r),_=a*r/(a-r);else if(o===kn)p=-(a+r)/(a-r),_=-2*a*r/(a-r);else if(o===ur)p=-a/(a-r),_=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=d,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=_,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=kn,l=!1){let c=this.elements,h=2/(t-e),d=2/(n-s),u=-(t+e)/(t-e),f=-(n+s)/(n-s),p,_;if(l)p=1/(a-r),_=a/(a-r);else if(o===kn)p=-2/(a-r),_=-(a+r)/(a-r);else if(o===ur)p=-1/(a-r),_=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=u,c[1]=0,c[5]=d,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=_,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Js=new D,Yn=new mt,O0=new D(0,0,0),B0=new D(1,1,1),qi=new D,Uo=new D,Rn=new D,Yd=new mt,Zd=new Mn,zn=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],d=s[2],u=s[6],f=s[10];switch(t){case"XYZ":this._y=Math.asin(st(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-st(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(st(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-d,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-st(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(u,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(st(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-st(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:He("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Yd.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Yd,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Zd.setFromEuler(this),this.setFromQuaternion(Zd,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};zn.DEFAULT_ORDER="XYZ";var mr=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},k0=0,Jd=new D,Ks=new Mn,vi=new mt,Fo=new D,jr=new D,z0=new D,H0=new Mn,Kd=new D(1,0,0),jd=new D(0,1,0),Qd=new D(0,0,1),ef={type:"added"},G0={type:"removed"},js={type:"childadded",child:null},Ph={type:"childremoved",child:null},Ih=!0,Lh=!0,an=class i extends hi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:k0++}),this.uuid=Ns(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new D,t=new zn,n=new Mn,s=new D(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new mt},normalMatrix:{value:new Ze}}),this.matrix=new mt,this.matrixWorld=new mt,this.matrixAutoUpdate=Ih,this.matrixWorldAutoUpdate=Lh,this.matrixWorldNeedsUpdate=!1,this.layers=new mr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Ks.setFromAxisAngle(e,t),this.quaternion.multiply(Ks),this}rotateOnWorldAxis(e,t){return Ks.setFromAxisAngle(e,t),this.quaternion.premultiply(Ks),this}rotateX(e){return this.rotateOnAxis(Kd,e)}rotateY(e){return this.rotateOnAxis(jd,e)}rotateZ(e){return this.rotateOnAxis(Qd,e)}translateOnAxis(e,t){return Jd.copy(e).applyQuaternion(this.quaternion),this.position.add(Jd.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Kd,e)}translateY(e){return this.translateOnAxis(jd,e)}translateZ(e){return this.translateOnAxis(Qd,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(vi.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Fo.copy(e):Fo.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),jr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?vi.lookAt(jr,Fo,this.up):vi.lookAt(Fo,jr,this.up),this.quaternion.setFromRotationMatrix(vi),s&&(vi.extractRotation(s.matrixWorld),Ks.setFromRotationMatrix(vi),this.quaternion.premultiply(Ks.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(We("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(ef),js.child=e,this.dispatchEvent(js),js.child=null):We("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(G0),Ph.child=e,this.dispatchEvent(Ph),Ph.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),vi.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),vi.multiply(e.parent.matrixWorld)),e.applyMatrix4(vi),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(ef),js.child=e,this.dispatchEvent(js),js.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(jr,e,z0),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(jr,H0,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*s,r[13]+=n-r[1]*t-r[5]*n-r[9]*s,r[14]+=s-r[2]*t-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let d=l[c];r(e.shapes,d)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){let o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),d=a(e.shapes),u=a(e.skeletons),f=a(e.animations),p=a(e.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),d.length>0&&(n.shapes=d),u.length>0&&(n.skeletons=u),f.length>0&&(n.animations=f),p.length>0&&(n.nodes=p)}return n.object=s,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return li('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Ih}static set DEFAULT_MATRIX_AUTO_UPDATE(e){li('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Ih=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return li('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Lh}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){li('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Lh=e}};an.DEFAULT_UP=new D(0,1,0);var Tt=class extends an{constructor(){super(),this.isGroup=!0,this.type="Group"}},V0={type:"move"},gr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Tt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Tt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new D,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new D),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Tt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new D,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new D,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(let _ of e.hand.values()){let m=t.getJointPose(_,n),g=this._getHandJoint(c,_);m!==null&&(g.matrix.fromArray(m.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=m.radius),g.visible=m!==null}let h=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],u=h.position.distanceTo(d.position),f=.02,p=.005;c.inputState.pinching&&u>f+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&u<=f-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(V0)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Tt;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},pp={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Zn={h:0,s:0,l:0},_s={h:0,s:0,l:0};function Dh(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var Se=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=$t){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,lt.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=lt.workingColorSpace){return this.r=e,this.g=t,this.b=n,lt.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=lt.workingColorSpace){if(e=Pu(e,1),t=st(t,0,1),n=st(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=Dh(a,r,e+1/3),this.g=Dh(a,r,e),this.b=Dh(a,r,e-1/3)}return lt.colorSpaceToWorking(this,s),this}setStyle(e,t=$t){function n(r){r!==void 0&&parseFloat(r)<1&&He("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:He("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);He("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=$t){let n=pp[e.toLowerCase()];return n!==void 0?this.setHex(n,t):He("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Ti(e.r),this.g=Ti(e.g),this.b=Ti(e.b),this}copyLinearToSRGB(e){return this.r=cr(e.r),this.g=cr(e.g),this.b=cr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=$t){return lt.workingToColorSpace(sn.copy(this),e),Math.round(st(sn.r*255,0,255))*65536+Math.round(st(sn.g*255,0,255))*256+Math.round(st(sn.b*255,0,255))}getHexString(e=$t){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=lt.workingColorSpace){lt.workingToColorSpace(sn.copy(this),t);let n=sn.r,s=sn.g,r=sn.b,a=Math.max(n,s,r),o=Math.min(n,s,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let d=a-o;switch(c=h<=.5?d/(a+o):d/(2-a-o),a){case n:l=(s-r)/d+(s<r?6:0);break;case s:l=(r-n)/d+2;break;case r:l=(n-s)/d+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=lt.workingColorSpace){return lt.workingToColorSpace(sn.copy(this),t),e.r=sn.r,e.g=sn.g,e.b=sn.b,e}getStyle(e=$t){lt.workingToColorSpace(sn.copy(this),e);let t=sn.r,n=sn.g,s=sn.b;return e!==$t?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(Zn),this.setHSL(Zn.h+e,Zn.s+t,Zn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Zn),e.getHSL(_s),Zn.s===0&&(Zn.h=_s.h),_s.s===0&&(_s.h=Zn.h);let n=aa(Zn.h,_s.h,t),s=aa(Zn.s,_s.s,t),r=aa(Zn.l,_s.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},sn=new Se;Se.NAMES=pp;var Ss=class extends an{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new zn,this.environmentIntensity=1,this.environmentRotation=new zn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},Jn=new D,yi=new D,Nh=new D,bi=new D,Qs=new D,er=new D,tf=new D,Uh=new D,Fh=new D,Oh=new D,Bh=new St,kh=new St,zh=new St,pa=class i{constructor(e=new D,t=new D,n=new D){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),Jn.subVectors(e,t),s.cross(Jn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){Jn.subVectors(s,t),yi.subVectors(n,t),Nh.subVectors(e,t);let a=Jn.dot(Jn),o=Jn.dot(yi),l=Jn.dot(Nh),c=yi.dot(yi),h=yi.dot(Nh),d=a*c-o*o;if(d===0)return r.set(0,0,0),null;let u=1/d,f=(c*l-o*h)*u,p=(a*h-o*l)*u;return r.set(1-f-p,p,f)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,bi)===null?!1:bi.x>=0&&bi.y>=0&&bi.x+bi.y<=1}static getInterpolation(e,t,n,s,r,a,o,l){return this.getBarycoord(e,t,n,s,bi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,bi.x),l.addScaledVector(a,bi.y),l.addScaledVector(o,bi.z),l)}static getInterpolatedAttribute(e,t,n,s,r,a){return Bh.setScalar(0),kh.setScalar(0),zh.setScalar(0),Bh.fromBufferAttribute(e,t),kh.fromBufferAttribute(e,n),zh.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(Bh,r.x),a.addScaledVector(kh,r.y),a.addScaledVector(zh,r.z),a}static isFrontFacing(e,t,n,s){return Jn.subVectors(n,t),yi.subVectors(e,t),Jn.cross(yi).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Jn.subVectors(this.c,this.b),yi.subVectors(this.a,this.b),Jn.cross(yi).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,a,o;Qs.subVectors(s,n),er.subVectors(r,n),Uh.subVectors(e,n);let l=Qs.dot(Uh),c=er.dot(Uh);if(l<=0&&c<=0)return t.copy(n);Fh.subVectors(e,s);let h=Qs.dot(Fh),d=er.dot(Fh);if(h>=0&&d<=h)return t.copy(s);let u=l*d-h*c;if(u<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),t.copy(n).addScaledVector(Qs,a);Oh.subVectors(e,r);let f=Qs.dot(Oh),p=er.dot(Oh);if(p>=0&&f<=p)return t.copy(r);let _=f*c-l*p;if(_<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(er,o);let m=h*p-f*d;if(m<=0&&d-h>=0&&f-p>=0)return tf.subVectors(r,s),o=(d-h)/(d-h+(f-p)),t.copy(s).addScaledVector(tf,o);let g=1/(m+_+u);return a=_*g,o=u*g,t.copy(n).addScaledVector(Qs,a).addScaledVector(er,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Hn=class{constructor(e=new D(1/0,1/0,1/0),t=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Kn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Kn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Kn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Kn):Kn.fromBufferAttribute(r,a),Kn.applyMatrix4(e.matrixWorld),this.expandByPoint(Kn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Oo.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Oo.copy(n.boundingBox)),Oo.applyMatrix4(e.matrixWorld),this.union(Oo)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return e.isEmpty()?!1:(this.clampPoint(e.center,Kn),Kn.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(Qr),Bo.subVectors(this.max,Qr),tr.subVectors(e.a,Qr),nr.subVectors(e.b,Qr),ir.subVectors(e.c,Qr),!Hh(W0,tr,nr,ir,Bo)))return!1;$i.subVectors(nr,tr),Yi.subVectors(ir,nr),vs.subVectors(tr,ir);let t=[0,-$i.z,$i.y,0,-Yi.z,Yi.y,0,-vs.z,vs.y,$i.z,0,-$i.x,Yi.z,0,-Yi.x,vs.z,0,-vs.x,-$i.y,$i.x,0,-Yi.y,Yi.x,0,-vs.y,vs.x,0];return Hh(t,tr,nr,ir,Bo)?(ko.crossVectors($i,Yi),t=[ko.x,ko.y,ko.z],Hh(t,tr,nr,ir,Bo)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Kn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Kn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Mi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Mi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Mi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Mi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Mi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Mi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Mi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Mi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Mi),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Mi=[new D,new D,new D,new D,new D,new D,new D,new D],Kn=new D,Oo=new Hn,tr=new D,nr=new D,ir=new D,$i=new D,Yi=new D,vs=new D,Qr=new D,Bo=new D,ko=new D,ys=new D,W0=[1,0,0,0,1,0,0,0,1];function Hh(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){ys.fromArray(i,r);let o=s.x*Math.abs(ys.x)+s.y*Math.abs(ys.y)+s.z*Math.abs(ys.z),l=e.dot(ys),c=t.dot(ys),h=n.dot(ys);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var zt=new D,zo=new te,X0=0,jt=class extends hi{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:X0++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=op,this.updateRanges=[],this.gpuType=vn,this.version=0,this._normalizationScale=e!==void 0?Iu(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)zo.fromBufferAttribute(this,t),zo.applyMatrix3(e),this.setXY(t,zo.x,zo.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)zt.fromBufferAttribute(this,t),zt.applyMatrix3(e),this.setXYZ(t,zt.x,zt.y,zt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)zt.fromBufferAttribute(this,t),zt.applyMatrix4(e),this.setXYZ(t,zt.x,zt.y,zt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)zt.fromBufferAttribute(this,t),zt.applyNormalMatrix(e),this.setXYZ(t,zt.x,zt.y,zt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)zt.fromBufferAttribute(this,t),zt.transformDirection(e),this.setXYZ(t,zt.x,zt.y,zt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):dp(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):fp(e,this.array)}};var xr=class extends jt{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var _r=class extends jt{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var ct=class extends jt{constructor(e,t,n){super(new Float32Array(e),t,n)}},q0=new Hn,ea=new D,Gh=new D,Ji=class{constructor(e=new D,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):q0.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;ea.subVectors(e,this.center);let t=ea.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(ea,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Gh.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(ea.copy(e.center).add(Gh)),this.expandByPoint(ea.copy(e.center).sub(Gh))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},$0=0,Bn=new mt,Vh=new an,sr=new D,Cn=new Hn,ta=new Hn,ri=new D,Ho=new D,Go=new D,Nt=class i extends hi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:$0++}),this.uuid=Ns(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(g0(e)?_r:xr)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Ze().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Bn.makeRotationFromQuaternion(e),this.applyMatrix4(Bn),this}rotateX(e){return Bn.makeRotationX(e),this.applyMatrix4(Bn),this}rotateY(e){return Bn.makeRotationY(e),this.applyMatrix4(Bn),this}rotateZ(e){return Bn.makeRotationZ(e),this.applyMatrix4(Bn),this}translate(e,t,n){return Bn.makeTranslation(e,t,n),this.applyMatrix4(Bn),this}scale(e,t,n){return Bn.makeScale(e,t,n),this.applyMatrix4(Bn),this}lookAt(e){return Vh.lookAt(e),Vh.updateMatrix(),this.applyMatrix4(Vh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(sr).negate(),this.translate(sr.x,sr.y,sr.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new ct(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&He("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Hn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){We("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];Cn.setFromBufferAttribute(r),this.morphTargetsRelative?(Ho.addVectors(this.boundingBox.min,Cn.min),Go.addVectors(this.boundingBox.max,Cn.max),this.boundingBox.expandByPoint(Ho),this.boundingBox.expandByPoint(Go)):(this.boundingBox.expandByPoint(Cn.min),this.boundingBox.expandByPoint(Cn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&We('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ji);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){We("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new D,1/0);return}if(e){let n=this.boundingSphere.center;if(Cn.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];ta.setFromBufferAttribute(o),this.morphTargetsRelative?(Ho.addVectors(Cn.min,ta.min),Go.addVectors(Cn.max,ta.max),Cn.expandByPoint(Ho),Cn.expandByPoint(Go)):(Cn.expandByPoint(ta.min),Cn.expandByPoint(ta.max))}Cn.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)ri.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(ri));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)ri.fromBufferAttribute(o,c),l&&(sr.fromBufferAttribute(e,c),ri.add(sr)),s=Math.max(s,n.distanceToSquared(ri))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&We('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){We("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new jt(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],l=[],c=new Uint8Array(n.count);for(let N=0;N<n.count;N++)o[N]=new D,l[N]=new D;let h=new D,d=new D,u=new D,f=new te,p=new te,_=new te,m=new D,g=new D;function v(N,R,C){c[N]=c[R]=c[C]=1,h.fromBufferAttribute(n,N),d.fromBufferAttribute(n,R),u.fromBufferAttribute(n,C),f.fromBufferAttribute(r,N),p.fromBufferAttribute(r,R),_.fromBufferAttribute(r,C),d.sub(h),u.sub(h),p.sub(f),_.sub(f);let F=1/(p.x*_.y-_.x*p.y);isFinite(F)&&(m.copy(d).multiplyScalar(_.y).addScaledVector(u,-p.y).multiplyScalar(F),g.copy(u).multiplyScalar(p.x).addScaledVector(d,-_.x).multiplyScalar(F),o[N].add(m),o[R].add(m),o[C].add(m),l[N].add(g),l[R].add(g),l[C].add(g))}let T=this.groups;T.length===0&&(T=[{start:0,count:e.count}]);for(let N=0,R=T.length;N<R;++N){let C=T[N],F=C.start,P=C.count;for(let k=F,L=Math.min(e.count,F+P);k<L;k+=3)v(e.getX(k+0),e.getX(k+1),e.getX(k+2))}let S=new D,E=new D,y=new D,x=new D;function w(N){y.fromBufferAttribute(s,N),x.copy(y);let R=o[N];S.copy(R),S.sub(y.multiplyScalar(y.dot(R))).normalize(),S.lengthSq()===0&&(Math.abs(x.x)<.9?S.set(1,0,0):S.set(0,1,0),S.crossVectors(x,S).normalize()),E.crossVectors(x,R);let F=E.dot(l[N])<0?-1:1;a.setXYZW(N,S.x,S.y,S.z,F)}for(let N=0,R=n.count;N<R;++N)c[N]&&w(N);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new jt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let u=0,f=n.count;u<f;u++)n.setXYZ(u,0,0,0);let s=new D,r=new D,a=new D,o=new D,l=new D,c=new D,h=new D,d=new D;if(e)for(let u=0,f=e.count;u<f;u+=3){let p=e.getX(u+0),_=e.getX(u+1),m=e.getX(u+2);s.fromBufferAttribute(t,p),r.fromBufferAttribute(t,_),a.fromBufferAttribute(t,m),h.subVectors(a,r),d.subVectors(s,r),h.cross(d),o.fromBufferAttribute(n,p),l.fromBufferAttribute(n,_),c.fromBufferAttribute(n,m),o.add(h),l.add(h),c.add(h),n.setXYZ(p,o.x,o.y,o.z),n.setXYZ(_,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let u=0,f=t.count;u<f;u+=3)s.fromBufferAttribute(t,u+0),r.fromBufferAttribute(t,u+1),a.fromBufferAttribute(t,u+2),h.subVectors(a,r),d.subVectors(s,r),h.cross(d),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)ri.fromBufferAttribute(e,t),ri.normalize(),e.setXYZ(t,ri.x,ri.y,ri.z)}toNonIndexed(){function e(o,l){let c=o.array,h=o.itemSize,d=o.normalized,u=new c.constructor(l.length*h),f=0,p=0;for(let _=0,m=l.length;_<m;_++){o.isInterleavedBufferAttribute?f=l[_]*o.data.stride+o.offset:f=l[_]*h;for(let g=0;g<h;g++)u[p++]=c[f++]}return new jt(u,h,d)}if(this.index===null)return He("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=e(l,n);t.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,d=c.length;h<d;h++){let u=c[h],f=e(u,n);l.push(f)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let l in n){let c=n[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let d=0,u=c.length;d<u;d++){let f=c[d];h.push(f.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(t))}let r=e.morphAttributes;for(let c in r){let h=[],d=r[c];for(let u=0,f=d.length;u<f;u++)h.push(d[u].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let c=0,h=a.length;c<h;c++){let d=a[c];this.addGroup(d.start,d.count,d.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var Wh=new D,Y0=new D,Z0=new Ze,Pn=class{constructor(e=new D(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=Wh.subVectors(n,t).cross(Y0.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let s=e.delta(Wh),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(s,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Z0.getNormalMatrix(e),s=this.coplanarPoint(Wh).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},J0=0,ui=class extends hi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:J0++}),this.uuid=Ns(),this.name="",this.type="Material",this.blending=Cr,this.side=is,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=mu,this.blendDst=gu,this.blendEquation=Is,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Se(0,0,0),this.blendAlpha=0,this.depthFunc=hr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=tp,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=hl,this.stencilZFail=hl,this.stencilZPass=hl,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){He(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){He(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Se().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new Pn().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new te().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new te().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}};var Si=new D,Xh=new D,Vo=new D,Wo=new D,ma=class{constructor(e=new D,t=new D(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Si)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Si.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Si.copy(this.origin).addScaledVector(this.direction,t),Si.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Xh.copy(e).add(t).multiplyScalar(.5),Vo.copy(t).sub(e).normalize(),Wo.copy(this.origin).sub(Xh);let r=e.distanceTo(t)*.5,a=-this.direction.dot(Vo),o=Wo.dot(this.direction),l=-Wo.dot(Vo),c=Wo.lengthSq(),h=Math.abs(1-a*a),d,u,f,p;if(h>0)if(d=a*l-o,u=a*o-l,p=r*h,d>=0)if(u>=-p)if(u<=p){let _=1/h;d*=_,u*=_,f=d*(d+a*u+2*o)+u*(a*d+u+2*l)+c}else u=r,d=Math.max(0,-(a*u+o)),f=-d*d+u*(u+2*l)+c;else u=-r,d=Math.max(0,-(a*u+o)),f=-d*d+u*(u+2*l)+c;else u<=-p?(d=Math.max(0,-(-a*r+o)),u=d>0?-r:Math.min(Math.max(-r,-l),r),f=-d*d+u*(u+2*l)+c):u<=p?(d=0,u=Math.min(Math.max(-r,-l),r),f=u*(u+2*l)+c):(d=Math.max(0,-(a*r+o)),u=d>0?r:Math.min(Math.max(-r,-l),r),f=-d*d+u*(u+2*l)+c);else u=a>0?-r:r,d=Math.max(0,-(a*u+o)),f=-d*d+u*(u+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(Xh).addScaledVector(Vo,u),f}intersectSphere(e,t){if(e.radius<0)return null;Si.subVectors(e.center,this.origin);let n=Si.dot(this.direction),s=Si.dot(Si)-n*n,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,u=this.origin;return c>=0?(n=(e.min.x-u.x)*c,s=(e.max.x-u.x)*c):(n=(e.max.x-u.x)*c,s=(e.min.x-u.x)*c),h>=0?(r=(e.min.y-u.y)*h,a=(e.max.y-u.y)*h):(r=(e.max.y-u.y)*h,a=(e.min.y-u.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),d>=0?(o=(e.min.z-u.z)*d,l=(e.max.z-u.z)*d):(o=(e.max.z-u.z)*d,l=(e.min.z-u.z)*d),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,Si)!==null}intersectTriangle(e,t,n,s,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,d=e.x-a.x,u=e.y-a.y,f=e.z-a.z,p=t.x-a.x,_=t.y-a.y,m=t.z-a.z,g=n.x-a.x,v=n.y-a.y,T=n.z-a.z,S=Math.abs(l),E=Math.abs(c),y=Math.abs(h),x,w,N,R,C,F,P,k,L,z,U,X;if(S>=E&&S>=y?(N=l,F=d,L=p,X=g,l>=0?(x=c,w=h,R=u,C=f,P=_,k=m,z=v,U=T):(x=h,w=c,R=f,C=u,P=m,k=_,z=T,U=v)):E>=y?(N=c,F=u,L=_,X=v,c>=0?(x=h,w=l,R=f,C=d,P=m,k=p,z=T,U=g):(x=l,w=h,R=d,C=f,P=p,k=m,z=g,U=T)):(N=h,F=f,L=m,X=T,h>=0?(x=l,w=c,R=d,C=u,P=p,k=_,z=g,U=v):(x=c,w=l,R=u,C=d,P=_,k=p,z=v,U=g)),N===0)return null;let H=x/N,Y=w/N,re=1/N,Ee=R-H*F,qe=C-Y*F,Z=P-H*L,ve=k-Y*L,Re=z-H*X,Be=U-Y*X,ye=Re*ve-Be*Z,ke=Ee*Be-qe*Re,At=Z*qe-ve*Ee;if(s){if(ye<0||ke<0||At<0)return null}else if((ye<0||ke<0||At<0)&&(ye>0||ke>0||At>0))return null;let Ge=ye+ke+At;if(Ge===0)return null;let it=re*(ye*F+ke*L+At*X);return(Ge>0?it<0:it>0)?null:this.at(it/Ge,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Qt=class extends ui{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Se(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new zn,this.combine=Wl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},nf=new mt,bs=new ma,Xo=new Ji,sf=new D,qo=new D,$o=new D,Yo=new D,rf=new D,af=new D,of=new D,Zo=new te,Jo=new te,Ko=new te,qh=new St,jo=new St,lf=new D,Qo=new D,Ue=class extends an{constructor(e=new Nt,t=new Qt){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){return this.getVertexAttribute("position",e,t)}getVertexAttribute(e,t,n){let s=this.geometry,r=s.attributes[e],a=s.morphAttributes[e],o=s.morphTargetsRelative;n.fromBufferAttribute(r,t);let l=this.morphTargetInfluences;if(a&&l){jo.setScalar(0);for(let c=0,h=a.length;c<h;c++){let d=l[c];d!==0&&(qh.fromBufferAttribute(a[c],t),o?jo.addScaledVector(qh,d):jo.addScaledVector(qh.sub(n),d))}n.add(jo)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Xo.copy(n.boundingSphere),Xo.applyMatrix4(r),bs.copy(e.ray).recast(e.near),!(Xo.containsPoint(bs.origin)===!1&&(bs.intersectSphere(Xo,sf)===null||bs.origin.distanceToSquared(sf)>(e.far-e.near)**2))&&(nf.copy(r).invert(),bs.copy(e.ray).applyMatrix4(nf),!(n.boundingBox!==null&&bs.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,bs)))}_computeIntersections(e,t,n){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,u=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let p=0,_=u.length;p<_;p++){let m=u[p],g=a[m.materialIndex],v=Math.max(m.start,f.start),T=Math.min(o.count,Math.min(m.start+m.count,f.start+f.count));for(let S=v,E=T;S<E;S+=3){let y=o.getX(S),x=o.getX(S+1),w=o.getX(S+2);s=el(this,g,e,n,c,h,d,y,x,w),s&&(s.faceIndex=Math.floor(S/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let p=Math.max(0,f.start),_=Math.min(o.count,f.start+f.count);for(let m=p,g=_;m<g;m+=3){let v=o.getX(m),T=o.getX(m+1),S=o.getX(m+2);s=el(this,a,e,n,c,h,d,v,T,S),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let p=0,_=u.length;p<_;p++){let m=u[p],g=a[m.materialIndex],v=Math.max(m.start,f.start),T=Math.min(l.count,Math.min(m.start+m.count,f.start+f.count));for(let S=v,E=T;S<E;S+=3){let y=S,x=S+1,w=S+2;s=el(this,g,e,n,c,h,d,y,x,w),s&&(s.faceIndex=Math.floor(S/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let p=Math.max(0,f.start),_=Math.min(l.count,f.start+f.count);for(let m=p,g=_;m<g;m+=3){let v=m,T=m+1,S=m+2;s=el(this,a,e,n,c,h,d,v,T,S),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}};function K0(i,e,t,n,s,r,a,o){let l;if(e.side===Gt?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,e.side===is,o),l===null)return null;Qo.copy(o),Qo.applyMatrix4(i.matrixWorld);let c=t.ray.origin.distanceTo(Qo);return c<t.near||c>t.far?null:{distance:c,point:Qo.clone(),object:i}}function el(i,e,t,n,s,r,a,o,l,c){i.getVertexAttribute("position",o,qo),i.getVertexAttribute("position",l,$o),i.getVertexAttribute("position",c,Yo);let h=K0(i,e,t,n,qo,$o,Yo,lf);if(h){let d=new D;pa.getBarycoord(lf,qo,$o,Yo,d),s&&(i.getVertexAttribute("uv",o,Zo),i.getVertexAttribute("uv",l,Jo),i.getVertexAttribute("uv",c,Ko),h.uv=new te().addScaledVector(Zo,d.x).addScaledVector(Jo,d.y).addScaledVector(Ko,d.z)),r&&(i.getVertexAttribute("uv1",o,Zo),i.getVertexAttribute("uv1",l,Jo),i.getVertexAttribute("uv1",c,Ko),h.uv1=new te().addScaledVector(Zo,d.x).addScaledVector(Jo,d.y).addScaledVector(Ko,d.z)),a&&(i.getVertexAttribute("normal",o,rf),i.getVertexAttribute("normal",l,af),i.getVertexAttribute("normal",c,of),h.normal=new D().addScaledVector(rf,d.x).addScaledVector(af,d.y).addScaledVector(of,d.z),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let u={a:o,b:l,c,normal:new D,materialIndex:0};pa.getNormal(qo,$o,Yo,u.normal),h.face=u,h.barycoord=d}return h}var ga=class extends xn{constructor(e=null,t=1,n=1,s,r,a,o,l,c=Dt,h=Dt,d,u){super(null,a,o,l,c,h,s,r,d,u),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var vr=class extends jt{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},rr=new mt,cf=new mt,tl=[],hf=new Hn,j0=new mt,na=new Ue,ia=new Ji,Ki=class extends Ue{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new vr(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,j0)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Hn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,rr),hf.copy(e.boundingBox).applyMatrix4(rr),this.boundingBox.union(hf)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Ji),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,rr),ia.copy(e.boundingSphere).applyMatrix4(rr),this.boundingSphere.union(ia)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=e*r+1;for(let o=0;o<n.length;o++)n[o]=s[a+o]}raycast(e,t){let n=this.matrixWorld,s=this.count;if(na.geometry=this.geometry,na.material=this.material,na.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ia.copy(this.boundingSphere),ia.applyMatrix4(n),e.ray.intersectsSphere(ia)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,rr),cf.multiplyMatrices(n,rr),na.matrixWorld=cf,na.raycast(e,tl);for(let a=0,o=tl.length;a<o;a++){let l=tl[a];l.instanceId=r,l.object=this,t.push(l)}tl.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new vr(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new ga(new Float32Array(s*this.count),s,this.count,Zl,vn));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<n.length;c++)a+=n[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=s*e;return r[l]=o,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},Ms=new Ji,Q0=new te(.5,.5),nl=new D,ji=class{constructor(e=new Pn,t=new Pn,n=new Pn,s=new Pn,r=new Pn,a=new Pn){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=kn,n=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],d=r[5],u=r[6],f=r[7],p=r[8],_=r[9],m=r[10],g=r[11],v=r[12],T=r[13],S=r[14],E=r[15];if(s[0].setComponents(c-a,f-h,g-p,E-v).normalize(),s[1].setComponents(c+a,f+h,g+p,E+v).normalize(),s[2].setComponents(c+o,f+d,g+_,E+T).normalize(),s[3].setComponents(c-o,f-d,g-_,E-T).normalize(),n)s[4].setComponents(l,u,m,S).normalize(),s[5].setComponents(c-l,f-u,g-m,E-S).normalize();else if(s[4].setComponents(c-l,f-u,g-m,E-S).normalize(),t===kn)s[5].setComponents(c+l,f+u,g+m,E+S).normalize();else if(t===ur)s[5].setComponents(l,u,m,S).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ms.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ms.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ms)}intersectsSprite(e){Ms.center.set(0,0,0);let t=Q0.distanceTo(e.center);return Ms.radius=.7071067811865476+t,Ms.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ms)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(nl.x=s.normal.x>0?e.max.x:e.min.x,nl.y=s.normal.y>0?e.max.y:e.min.y,nl.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(nl)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},uf=new mt,wl=class i{constructor(){this.coordinateSystem=kn,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let s=0;s<t.length;s++){let r=t[s];uf.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new ji),n[s].setFromProjectionMatrix(uf,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new ji),t[s].copy(n[s]);return this._count=e._count,this}clone(){return new i().copy(this)}};var xa=class extends xn{constructor(e=[],t=Ii,n,s,r,a,o,l,c,h){super(e,t,n,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Ei=class extends xn{constructor(e,t,n,s,r,a,o,l,c){super(e,t,n,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var Ai=class extends xn{constructor(e,t,n=jn,s,r,a,o=Dt,l=Dt,c,h=ci,d=1){if(h!==ci&&h!==fi)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:e,height:t,depth:d};super(u,s,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new pr(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},_a=class extends Ai{constructor(e,t=jn,n=Ii,s,r,a=Dt,o=Dt,l,c=ci){let h={width:e,height:e,depth:1},d=[h,h,h,h,h,h];super(e,e,t,n,s,r,a,o,l,c),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},va=class extends xn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},on=class i extends Nt{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],d=[],u=0,f=0;p("z","y","x",-1,-1,n,t,e,a,r,0),p("z","y","x",1,-1,n,t,-e,a,r,1),p("x","z","y",1,1,e,n,t,s,a,2),p("x","z","y",1,-1,e,n,-t,s,a,3),p("x","y","z",1,-1,e,t,n,s,r,4),p("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new ct(c,3)),this.setAttribute("normal",new ct(h,3)),this.setAttribute("uv",new ct(d,2));function p(_,m,g,v,T,S,E,y,x,w,N){let R=S/x,C=E/w,F=S/2,P=E/2,k=y/2,L=x+1,z=w+1,U=0,X=0,H=new D;for(let Y=0;Y<z;Y++){let re=Y*C-P;for(let Ee=0;Ee<L;Ee++){let qe=Ee*R-F;H[_]=qe*v,H[m]=re*T,H[g]=k,c.push(H.x,H.y,H.z),H[_]=0,H[m]=0,H[g]=y>0?1:-1,h.push(H.x,H.y,H.z),d.push(Ee/x),d.push(1-Y/w),U+=1}}for(let Y=0;Y<w;Y++)for(let re=0;re<x;re++){let Ee=u+re+L*Y,qe=u+re+L*(Y+1),Z=u+(re+1)+L*(Y+1),ve=u+(re+1)+L*Y;l.push(Ee,qe,ve),l.push(qe,Z,ve),X+=6}o.addGroup(f,X,N),f+=X,u+=U}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var ln=class i extends Nt{constructor(e=1,t=1,n=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],d=[],u=[],f=[],p=0,_=[],m=n/2,g=0;v(),a===!1&&(e>0&&T(!0),t>0&&T(!1)),this.setIndex(h),this.setAttribute("position",new ct(d,3)),this.setAttribute("normal",new ct(u,3)),this.setAttribute("uv",new ct(f,2));function v(){let S=new D,E=new D,y=0,x=(t-e)/n;for(let w=0;w<=r;w++){let N=[],R=w/r,C=R*(t-e)+e;for(let F=0;F<=s;F++){let P=F/s,k=P*l+o,L=Math.sin(k),z=Math.cos(k);E.x=C*L,E.y=-R*n+m,E.z=C*z,d.push(E.x,E.y,E.z),S.set(L,x,z).normalize(),u.push(S.x,S.y,S.z),f.push(P,1-R),N.push(p++)}_.push(N)}for(let w=0;w<s;w++)for(let N=0;N<r;N++){let R=_[N][w],C=_[N+1][w],F=_[N+1][w+1],P=_[N][w+1];(e>0||N!==0)&&(h.push(R,C,P),y+=3),(t>0||N!==r-1)&&(h.push(C,F,P),y+=3)}c.addGroup(g,y,0),g+=y}function T(S){let E=p,y=new te,x=new D,w=0,N=S===!0?e:t,R=S===!0?1:-1;for(let F=1;F<=s;F++)d.push(0,m*R,0),u.push(0,R,0),f.push(.5,.5),p++;let C=p;for(let F=0;F<=s;F++){let k=F/s*l+o,L=Math.cos(k),z=Math.sin(k);x.x=N*z,x.y=m*R,x.z=N*L,d.push(x.x,x.y,x.z),u.push(0,R,0),y.x=L*.5+.5,y.y=z*.5*R+.5,f.push(y.x,y.y),p++}for(let F=0;F<s;F++){let P=E+F,k=C+F;S===!0?h.push(k,k+1,P):h.push(k+1,k,P),w+=3}c.addGroup(g,w,S===!0?1:2),g+=w}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},ws=class i extends ln{constructor(e=1,t=1,n=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,e,t,n,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(e){return new i(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Tl=class i extends Nt{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};let r=[],a=[];o(s),c(n),h(),this.setAttribute("position",new ct(r,3)),this.setAttribute("normal",new ct(r.slice(),3)),this.setAttribute("uv",new ct(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(v){let T=new D,S=new D,E=new D;for(let y=0;y<t.length;y+=3)f(t[y+0],T),f(t[y+1],S),f(t[y+2],E),l(T,S,E,v)}function l(v,T,S,E){let y=E+1,x=[];for(let w=0;w<=y;w++){x[w]=[];let N=v.clone().lerp(S,w/y),R=T.clone().lerp(S,w/y),C=y-w;for(let F=0;F<=C;F++)F===0&&w===y?x[w][F]=N:x[w][F]=N.clone().lerp(R,F/C)}for(let w=0;w<y;w++)for(let N=0;N<2*(y-w)-1;N++){let R=Math.floor(N/2);N%2===0?(u(x[w][R+1]),u(x[w+1][R]),u(x[w][R])):(u(x[w][R+1]),u(x[w+1][R+1]),u(x[w+1][R]))}}function c(v){let T=new D;for(let S=0;S<r.length;S+=3)T.x=r[S+0],T.y=r[S+1],T.z=r[S+2],T.normalize().multiplyScalar(v),r[S+0]=T.x,r[S+1]=T.y,r[S+2]=T.z}function h(){let v=new D;for(let T=0;T<r.length;T+=3){v.x=r[T+0],v.y=r[T+1],v.z=r[T+2];let S=m(v)/2/Math.PI+.5,E=g(v)/Math.PI+.5;a.push(S,1-E)}p(),d()}function d(){for(let v=0;v<a.length;v+=6){let T=a[v+0],S=a[v+2],E=a[v+4],y=Math.max(T,S,E),x=Math.min(T,S,E);y>.9&&x<.1&&(T<.2&&(a[v+0]+=1),S<.2&&(a[v+2]+=1),E<.2&&(a[v+4]+=1))}}function u(v){r.push(v.x,v.y,v.z)}function f(v,T){let S=v*3;T.x=e[S+0],T.y=e[S+1],T.z=e[S+2]}function p(){let v=new D,T=new D,S=new D,E=new D,y=new te,x=new te,w=new te;for(let N=0,R=0;N<r.length;N+=9,R+=6){v.set(r[N+0],r[N+1],r[N+2]),T.set(r[N+3],r[N+4],r[N+5]),S.set(r[N+6],r[N+7],r[N+8]),y.set(a[R+0],a[R+1]),x.set(a[R+2],a[R+3]),w.set(a[R+4],a[R+5]),E.copy(v).add(T).add(S).divideScalar(3);let C=m(E);_(y,R+0,v,C),_(x,R+2,T,C),_(w,R+4,S,C)}}function _(v,T,S,E){E<0&&v.x===1&&(a[T]=v.x-1),S.x===0&&S.z===0&&(a[T]=E/2/Math.PI+.5)}function m(v){return Math.atan2(v.z,-v.x)}function g(v){return Math.atan2(-v.y,Math.sqrt(v.x*v.x+v.z*v.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.vertices,e.indices,e.radius,e.detail)}};var In=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){He("Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,s=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),s=0,r=n.length,a;t?a=t:a=e*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=n[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===a)return s/(r-1);let h=n[s],u=n[s+1]-h,f=(a-h)/u;return(s+f)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),l=t||(a.isVector2?new te:new D);return l.copy(o).sub(a).normalize(),l}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new D,s=[],r=[],a=[],o=new D,l=new mt;for(let f=0;f<=e;f++){let p=f/e;s[f]=this.getTangentAt(p,new D)}r[0]=new D,a[0]=new D;let c=Number.MAX_VALUE,h=Math.abs(s[0].x),d=Math.abs(s[0].y),u=Math.abs(s[0].z);h<=c&&(c=h,n.set(1,0,0)),d<=c&&(c=d,n.set(0,1,0)),u<=c&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let f=1;f<=e;f++){if(r[f]=r[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(s[f-1],s[f]),o.length()>Number.EPSILON){o.normalize();let p=Math.acos(st(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(o,p))}a[f].crossVectors(s[f],r[f])}if(t===!0){let f=Math.acos(st(r[0].dot(r[e]),-1,1));f/=e,s[0].dot(o.crossVectors(r[0],r[e]))>0&&(f=-f);for(let p=1;p<=e;p++)r[p].applyMatrix4(l.makeRotationAxis(s[p],f*p)),a[p].crossVectors(s[p],r[p])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},yr=class extends In{constructor(e=0,t=0,n=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(e,t=new te){let n=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+e*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),d=Math.sin(this.aRotation),u=l-this.aX,f=c-this.aY;l=u*h-f*d+this.aX,c=u*d+f*h+this.aY}return n.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},El=class extends yr{constructor(e,t,n,s,r,a){super(e,t,n,n,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function Lu(){let i=0,e=0,t=0,n=0;function s(r,a,o,l){i=r,e=o,t=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,d){let u=(a-r)/c-(o-r)/(c+h)+(o-a)/h,f=(o-a)/h-(l-a)/(h+d)+(l-o)/d;u*=h,f*=h,s(a,o,u,f)},calc:function(r){let a=r*r,o=a*r;return i+e*r+t*a+n*o}}}var df=new D,ff=new D,$h=new Lu,Yh=new Lu,Zh=new Lu,Al=class extends In{constructor(e=[],t=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=s}getPoint(e,t=new D){let n=t,s=this.points,r=s.length,a=(r-(this.closed?0:1))*e,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=s[(o-1)%r]:(ff.subVectors(s[0],s[1]).add(s[0]),c=ff);let d=s[o%r],u=s[(o+1)%r];if(this.closed||o+2<r?h=s[(o+2)%r]:(df.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=df),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,p=Math.pow(c.distanceToSquared(d),f),_=Math.pow(d.distanceToSquared(u),f),m=Math.pow(u.distanceToSquared(h),f);_<1e-4&&(_=1),p<1e-4&&(p=_),m<1e-4&&(m=_),$h.initNonuniformCatmullRom(c.x,d.x,u.x,h.x,p,_,m),Yh.initNonuniformCatmullRom(c.y,d.y,u.y,h.y,p,_,m),Zh.initNonuniformCatmullRom(c.z,d.z,u.z,h.z,p,_,m)}else this.curveType==="catmullrom"&&($h.initCatmullRom(c.x,d.x,u.x,h.x,this.tension),Yh.initCatmullRom(c.y,d.y,u.y,h.y,this.tension),Zh.initCatmullRom(c.z,d.z,u.z,h.z,this.tension));return n.set($h.calc(l),Yh.calc(l),Zh.calc(l)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new D().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function pf(i,e,t,n,s){let r=(n-e)*.5,a=(s-t)*.5,o=i*i,l=i*o;return(2*t-2*n+r+a)*l+(-3*t+3*n-2*r-a)*o+r*i+t}function eg(i,e){let t=1-i;return t*t*e}function tg(i,e){return 2*(1-i)*i*e}function ng(i,e){return i*i*e}function oa(i,e,t,n){return eg(i,e)+tg(i,t)+ng(i,n)}function ig(i,e){let t=1-i;return t*t*t*e}function sg(i,e){let t=1-i;return 3*t*t*i*e}function rg(i,e){return 3*(1-i)*i*i*e}function ag(i,e){return i*i*i*e}function la(i,e,t,n,s){return ig(i,e)+sg(i,t)+rg(i,n)+ag(i,s)}var ya=class extends In{constructor(e=new te,t=new te,n=new te,s=new te){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new te){let n=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(la(e,s.x,r.x,a.x,o.x),la(e,s.y,r.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Rl=class extends In{constructor(e=new D,t=new D,n=new D,s=new D){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new D){let n=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(la(e,s.x,r.x,a.x,o.x),la(e,s.y,r.y,a.y,o.y),la(e,s.z,r.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},ba=class extends In{constructor(e=new te,t=new te){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new te){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new te){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Cl=class extends In{constructor(e=new D,t=new D){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new D){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new D){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Ma=class extends In{constructor(e=new te,t=new te,n=new te){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new te){let n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(oa(e,s.x,r.x,a.x),oa(e,s.y,r.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Pl=class extends In{constructor(e=new D,t=new D,n=new D){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new D){let n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(oa(e,s.x,r.x,a.x),oa(e,s.y,r.y,a.y),oa(e,s.z,r.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Sa=class extends In{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new te){let n=t,s=this.points,r=(s.length-1)*e,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],c=s[a],h=s[a>s.length-2?s.length-1:a+1],d=s[a>s.length-3?s.length-1:a+2];return n.set(pf(o,l.x,c.x,h.x,d.x),pf(o,l.y,c.y,h.y,d.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new te().fromArray(s))}return this}},tu=Object.freeze({__proto__:null,ArcCurve:El,CatmullRomCurve3:Al,CubicBezierCurve:ya,CubicBezierCurve3:Rl,EllipseCurve:yr,LineCurve:ba,LineCurve3:Cl,QuadraticBezierCurve:Ma,QuadraticBezierCurve3:Pl,SplineCurve:Sa}),Il=class extends In{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new tu[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let a=s[r]-n,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,t)}r++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,s=this.curves.length;n<s;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let s=0,r=this.curves;s<r.length;s++){let a=r[s],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,l=a.getPoints(o);for(let c=0;c<l.length;c++){let h=l[c];n&&n.equals(h)||(t.push(h),n=h)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this.cacheLengths=null,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let s=e.curves[t];this.curves.push(new tu[s.type]().fromJSON(s))}return this.cacheLengths=null,this}},Ts=class extends Il{constructor(e){super(),this.type="Path",this.currentPoint=new te,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new ba(this.currentPoint.clone(),new te(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,s){let r=new Ma(this.currentPoint.clone(),new te(e,t),new te(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(e,t,n,s,r,a){let o=new ya(this.currentPoint.clone(),new te(e,t),new te(n,s),new te(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),n=new Sa(t);return this.curves.push(n),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,s,r,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+o,t+l,n,s,r,a),this}absarc(e,t,n,s,r,a){return this.absellipse(e,t,n,n,s,r,a),this}ellipse(e,t,n,s,r,a,o,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(e+c,t+h,n,s,r,a,o,l),this}absellipse(e,t,n,s,r,a,o,l){let c=new yr(e,t,n,s,r,a,o,l);if(this.curves.length>0){let d=c.getPoint(0);d.equals(this.currentPoint)||this.lineTo(d.x,d.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},Ri=class extends Ts{constructor(e){super(e),this.uuid=Ns(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,s=this.holes.length;n<s;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let s=e.holes[t];this.holes.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let s=this.holes[t];e.holes.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let s=e.holes[t];this.holes.push(new Ts().fromJSON(s))}return this}};function og(i,e,t=2){let n=e&&e.length,s=n?e[0]*t:i.length,r=mp(i,0,s,t,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(n&&(r=dg(i,e,r,t)),i.length>80*t){o=i[0],l=i[1];let h=o,d=l;for(let u=t;u<s;u+=t){let f=i[u],p=i[u+1];f<o&&(o=f),p<l&&(l=p),f>h&&(h=f),p>d&&(d=p)}c=Math.max(h-o,d-l),c=c!==0?32767/c:0}return wa(r,a,t,o,l,c,0),a}function mp(i,e,t,n,s){let r;if(s===Sg(i,e,t,n)>0)for(let a=e;a<t;a+=n)r=mf(a/n|0,i[a],i[a+1],r);else for(let a=t-n;a>=e;a-=n)r=mf(a/n|0,i[a],i[a+1],r);return r&&br(r,r.next)&&(Ea(r),r=r.next),r}function Es(i,e){if(!i)return i;e||(e=i);let t=i,n;do if(n=!1,!t.steiner&&(br(t,t.next)||Lt(t.prev,t,t.next)===0)){if(Ea(t),t=e=t.prev,t===t.next)break;n=!0}else t=t.next;while(n||t!==e);return e}function wa(i,e,t,n,s,r,a){if(!i)return;!a&&r&&xg(i,n,s,r);let o=i;for(;i.prev!==i.next;){let l=i.prev,c=i.next;if(r?cg(i,n,s,r):lg(i)){e.push(l.i,i.i,c.i),Ea(i),i=c.next,o=c.next;continue}if(i=c,i===o){a?a===1?(i=hg(Es(i),e),wa(i,e,t,n,s,r,2)):a===2&&ug(i,e,t,n,s,r):wa(Es(i),e,t,n,s,r,1);break}}}function lg(i){let e=i.prev,t=i,n=i.next;if(Lt(e,t,n)>=0)return!1;let s=e.x,r=t.x,a=n.x,o=e.y,l=t.y,c=n.y,h=Math.min(s,r,a),d=Math.min(o,l,c),u=Math.max(s,r,a),f=Math.max(o,l,c),p=n.next;for(;p!==e;){if(p.x>=h&&p.x<=u&&p.y>=d&&p.y<=f&&sa(s,o,r,l,a,c,p.x,p.y)&&Lt(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function cg(i,e,t,n){let s=i.prev,r=i,a=i.next;if(Lt(s,r,a)>=0)return!1;let o=s.x,l=r.x,c=a.x,h=s.y,d=r.y,u=a.y,f=Math.min(o,l,c),p=Math.min(h,d,u),_=Math.max(o,l,c),m=Math.max(h,d,u),g=nu(f,p,e,t,n),v=nu(_,m,e,t,n),T=i.prevZ,S=i.nextZ;for(;T&&T.z>=g&&S&&S.z<=v;){if(T.x>=f&&T.x<=_&&T.y>=p&&T.y<=m&&T!==s&&T!==a&&sa(o,h,l,d,c,u,T.x,T.y)&&Lt(T.prev,T,T.next)>=0||(T=T.prevZ,S.x>=f&&S.x<=_&&S.y>=p&&S.y<=m&&S!==s&&S!==a&&sa(o,h,l,d,c,u,S.x,S.y)&&Lt(S.prev,S,S.next)>=0))return!1;S=S.nextZ}for(;T&&T.z>=g;){if(T.x>=f&&T.x<=_&&T.y>=p&&T.y<=m&&T!==s&&T!==a&&sa(o,h,l,d,c,u,T.x,T.y)&&Lt(T.prev,T,T.next)>=0)return!1;T=T.prevZ}for(;S&&S.z<=v;){if(S.x>=f&&S.x<=_&&S.y>=p&&S.y<=m&&S!==s&&S!==a&&sa(o,h,l,d,c,u,S.x,S.y)&&Lt(S.prev,S,S.next)>=0)return!1;S=S.nextZ}return!0}function hg(i,e){let t=i;do{let n=t.prev,s=t.next.next;!br(n,s)&&xp(n,t,t.next,s)&&Ta(n,s)&&Ta(s,n)&&(e.push(n.i,t.i,s.i),Ea(t),Ea(t.next),t=i=s),t=t.next}while(t!==i);return Es(t)}function ug(i,e,t,n,s,r){let a=i;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&yg(a,o)){let l=_p(a,o);a=Es(a,a.next),l=Es(l,l.next),wa(a,e,t,n,s,r,0),wa(l,e,t,n,s,r,0);return}o=o.next}a=a.next}while(a!==i)}function dg(i,e,t,n){let s=[];for(let r=0,a=e.length;r<a;r++){let o=e[r]*n,l=r<a-1?e[r+1]*n:i.length,c=mp(i,o,l,n,!1);c===c.next&&(c.steiner=!0),s.push(vg(c))}s.sort(fg);for(let r=0;r<s.length;r++)t=pg(s[r],t);return t}function fg(i,e){let t=i.x-e.x;if(t===0&&(t=i.y-e.y,t===0)){let n=(i.next.y-i.y)/(i.next.x-i.x),s=(e.next.y-e.y)/(e.next.x-e.x);t=n-s}return t}function pg(i,e){let t=mg(i,e);if(!t)return e;let n=_p(t,i);return Es(n,n.next),Es(t,t.next)}function mg(i,e){let t=e,n=i.x,s=i.y,r=-1/0,a;if(br(i,t))return t;do{if(br(i,t.next))return t.next;if(s<=t.y&&s>=t.next.y&&t.next.y!==t.y){let d=t.x+(s-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(d<=n&&d>r&&(r=d,a=t.x<t.next.x?t:t.next,d===n))return a}t=t.next}while(t!==e);if(!a)return null;let o=a,l=a.x,c=a.y,h=1/0;t=a;do{if(n>=t.x&&t.x>=l&&n!==t.x&&gp(s<c?n:r,s,l,c,s<c?r:n,s,t.x,t.y)){let d=Math.abs(s-t.y)/(n-t.x);Ta(t,i)&&(d<h||d===h&&(t.x>a.x||t.x===a.x&&gg(a,t)))&&(a=t,h=d)}t=t.next}while(t!==o);return a}function gg(i,e){return Lt(i.prev,i,e.prev)<0&&Lt(e.next,i,i.next)<0}function xg(i,e,t,n){let s=i;do s.z===0&&(s.z=nu(s.x,s.y,e,t,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,_g(s)}function _g(i){let e,t=1;do{let n=i,s;i=null;let r=null;for(e=0;n;){e++;let a=n,o=0;for(let c=0;c<t&&(o++,a=a.nextZ,!!a);c++);let l=t;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||n.z<=a.z)?(s=n,n=n.nextZ,o--):(s=a,a=a.nextZ,l--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;n=a}r.nextZ=null,t*=2}while(e>1);return i}function nu(i,e,t,n,s){return i=(i-t)*s|0,e=(e-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,i|e<<1}function vg(i){let e=i,t=i;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==i);return t}function gp(i,e,t,n,s,r,a,o){return(s-a)*(e-o)>=(i-a)*(r-o)&&(i-a)*(n-o)>=(t-a)*(e-o)&&(t-a)*(r-o)>=(s-a)*(n-o)}function sa(i,e,t,n,s,r,a,o){return!(i===a&&e===o)&&gp(i,e,t,n,s,r,a,o)}function yg(i,e){return i.next.i!==e.i&&i.prev.i!==e.i&&!bg(i,e)&&(Ta(i,e)&&Ta(e,i)&&Mg(i,e)&&(Lt(i.prev,i,e.prev)||Lt(i,e.prev,e))||br(i,e)&&Lt(i.prev,i,i.next)>0&&Lt(e.prev,e,e.next)>0)}function Lt(i,e,t){return(e.y-i.y)*(t.x-e.x)-(e.x-i.x)*(t.y-e.y)}function br(i,e){return i.x===e.x&&i.y===e.y}function xp(i,e,t,n){let s=sl(Lt(i,e,t)),r=sl(Lt(i,e,n)),a=sl(Lt(t,n,i)),o=sl(Lt(t,n,e));return!!(s!==r&&a!==o||s===0&&il(i,t,e)||r===0&&il(i,n,e)||a===0&&il(t,i,n)||o===0&&il(t,e,n))}function il(i,e,t){return e.x<=Math.max(i.x,t.x)&&e.x>=Math.min(i.x,t.x)&&e.y<=Math.max(i.y,t.y)&&e.y>=Math.min(i.y,t.y)}function sl(i){return i>0?1:i<0?-1:0}function bg(i,e){let t=i;do{if(t.i!==i.i&&t.next.i!==i.i&&t.i!==e.i&&t.next.i!==e.i&&xp(t,t.next,i,e))return!0;t=t.next}while(t!==i);return!1}function Ta(i,e){return Lt(i.prev,i,i.next)<0?Lt(i,e,i.next)>=0&&Lt(i,i.prev,e)>=0:Lt(i,e,i.prev)<0||Lt(i,i.next,e)<0}function Mg(i,e){let t=i,n=!1,s=(i.x+e.x)/2,r=(i.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&s<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(n=!n),t=t.next;while(t!==i);return n}function _p(i,e){let t=iu(i.i,i.x,i.y),n=iu(e.i,e.x,e.y),s=i.next,r=e.prev;return i.next=e,e.prev=i,t.next=s,s.prev=t,n.next=t,t.prev=n,r.next=n,n.prev=r,n}function mf(i,e,t,n){let s=iu(i,e,t);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function Ea(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function iu(i,e,t){return{i,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Sg(i,e,t,n){let s=0;for(let r=e,a=t-n;r<t;r+=n)s+=(i[a]-i[r])*(i[r+1]+i[a+1]),a=r;return s}var su=class{static triangulate(e,t,n=2){return og(e,t,n)}},mn=class i{static area(e){let t=e.length,n=0;for(let s=t-1,r=0;r<t;s=r++)n+=e[s].x*e[r].y-e[r].x*e[s].y;return n*.5}static isClockWise(e){return i.area(e)<0}static triangulateShape(e,t){let n=[],s=[],r=[];gf(e),xf(n,e);let a=e.length;t.forEach(gf);for(let l=0;l<t.length;l++)s.push(a),a+=t[l].length,xf(n,t[l]);let o=su.triangulate(n,s);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function gf(i){let e=i.length;e>2&&i[e-1].equals(i[0])&&i.pop()}function xf(i,e){for(let t=0;t<e.length;t++)i.push(e[t].x),i.push(e[t].y)}var Ci=class i extends Nt{constructor(e=new Ri([new te(.5,.5),new te(-.5,.5),new te(-.5,-.5),new te(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,s=[],r=[];for(let o=0,l=e.length;o<l;o++){let c=e[o];a(c)}this.setAttribute("position",new ct(s,3)),this.setAttribute("uv",new ct(r,2)),this.computeVertexNormals();function a(o){let l=[],c=t.curveSegments!==void 0?t.curveSegments:12,h=t.steps!==void 0?t.steps:1,d=t.depth!==void 0?t.depth:1,u=t.bevelEnabled!==void 0?t.bevelEnabled:!0,f=t.bevelThickness!==void 0?t.bevelThickness:.2,p=t.bevelSize!==void 0?t.bevelSize:f-.1,_=t.bevelOffset!==void 0?t.bevelOffset:0,m=t.bevelSegments!==void 0?t.bevelSegments:3,g=t.extrudePath,v=t.UVGenerator!==void 0?t.UVGenerator:wg,T,S=!1,E,y,x,w;if(g){T=g.getSpacedPoints(h),S=!0,u=!1;let ee=g.isCatmullRomCurve3?g.closed:!1;E=g.computeFrenetFrames(h,ee),y=new D,x=new D,w=new D}u||(m=0,f=0,p=0,_=0);let N=o.extractPoints(c),R=N.shape,C=N.holes;!mn.isClockWise(R)&&(R=R.reverse());for(let ee=0,ue=C.length;ee<ue;ee++){let le=C[ee];mn.isClockWise(le)&&(C[ee]=le.reverse())}function P(ee){let le=10000000000000001e-36,Ae=ee[0];for(let xe=1;xe<=ee.length;xe++){let Je=xe%ee.length,Fe=ee[Je],rt=Fe.x-Ae.x,ht=Fe.y-Ae.y,xt=rt*rt+ht*ht,B=Math.max(Math.abs(Fe.x),Math.abs(Fe.y),Math.abs(Ae.x),Math.abs(Ae.y)),Bt=le*B*B;if(xt<=Bt){ee.splice(Je,1),xe--;continue}Ae=Fe}}P(R),C.forEach(P);let k=C.length,L=R;for(let ee=0;ee<k;ee++){let ue=C[ee];R=R.concat(ue)}function z(ee,ue,le){return ue||We("ExtrudeGeometry: vec does not exist"),ee.clone().addScaledVector(ue,le)}let U=R.length;function X(ee,ue,le){let Ae,xe,Je,Fe=ee.x-ue.x,rt=ee.y-ue.y,ht=le.x-ee.x,xt=le.y-ee.y,B=Fe*Fe+rt*rt,Bt=Fe*xt-rt*ht;if(Math.abs(Bt)>Number.EPSILON){let at=Math.sqrt(B),bt=Math.sqrt(ht*ht+xt*xt),ce=ue.x-rt/at,Ut=ue.y+Fe/at,Ve=le.x-xt/bt,Ye=le.y+ht/bt,A=((Ve-ce)*xt-(Ye-Ut)*ht)/(Fe*xt-rt*ht);Ae=ce+Fe*A-ee.x,xe=Ut+rt*A-ee.y;let b=Ae*Ae+xe*xe;if(b<=2)return new te(Ae,xe);Je=Math.sqrt(b/2)}else{let at=!1;Fe>Number.EPSILON?ht>Number.EPSILON&&(at=!0):Fe<-Number.EPSILON?ht<-Number.EPSILON&&(at=!0):Math.sign(rt)===Math.sign(xt)&&(at=!0),at?(Ae=-rt,xe=Fe,Je=Math.sqrt(B)):(Ae=Fe,xe=rt,Je=Math.sqrt(B/2))}return new te(Ae/Je,xe/Je)}let H=[];for(let ee=0,ue=L.length,le=ue-1,Ae=ee+1;ee<ue;ee++,le++,Ae++)le===ue&&(le=0),Ae===ue&&(Ae=0),H[ee]=X(L[ee],L[le],L[Ae]);let Y=[],re,Ee=H.concat();for(let ee=0,ue=k;ee<ue;ee++){let le=C[ee];re=[];for(let Ae=0,xe=le.length,Je=xe-1,Fe=Ae+1;Ae<xe;Ae++,Je++,Fe++)Je===xe&&(Je=0),Fe===xe&&(Fe=0),re[Ae]=X(le[Ae],le[Je],le[Fe]);Y.push(re),Ee=Ee.concat(re)}let qe;if(m===0)qe=mn.triangulateShape(L,C);else{let ee=[],ue=[];for(let le=0;le<m;le++){let Ae=le/m,xe=f*Math.cos(Ae*Math.PI/2),Je=p*Math.sin(Ae*Math.PI/2)+_;for(let Fe=0,rt=L.length;Fe<rt;Fe++){let ht=z(L[Fe],H[Fe],Je);ke(ht.x,ht.y,-xe),Ae===0&&ee.push(ht)}for(let Fe=0,rt=k;Fe<rt;Fe++){let ht=C[Fe];re=Y[Fe];let xt=[];for(let B=0,Bt=ht.length;B<Bt;B++){let at=z(ht[B],re[B],Je);ke(at.x,at.y,-xe),Ae===0&&xt.push(at)}Ae===0&&ue.push(xt)}}qe=mn.triangulateShape(ee,ue)}let Z=qe.length,ve=p+_;for(let ee=0;ee<U;ee++){let ue=u?z(R[ee],Ee[ee],ve):R[ee];S?(x.copy(E.normals[0]).multiplyScalar(ue.x),y.copy(E.binormals[0]).multiplyScalar(ue.y),w.copy(T[0]).add(x).add(y),ke(w.x,w.y,w.z)):ke(ue.x,ue.y,0)}for(let ee=1;ee<=h;ee++)for(let ue=0;ue<U;ue++){let le=u?z(R[ue],Ee[ue],ve):R[ue];S?(x.copy(E.normals[ee]).multiplyScalar(le.x),y.copy(E.binormals[ee]).multiplyScalar(le.y),w.copy(T[ee]).add(x).add(y),ke(w.x,w.y,w.z)):ke(le.x,le.y,d/h*ee)}for(let ee=m-1;ee>=0;ee--){let ue=ee/m,le=f*Math.cos(ue*Math.PI/2),Ae=p*Math.sin(ue*Math.PI/2)+_;for(let xe=0,Je=L.length;xe<Je;xe++){let Fe=z(L[xe],H[xe],Ae);ke(Fe.x,Fe.y,d+le)}for(let xe=0,Je=C.length;xe<Je;xe++){let Fe=C[xe];re=Y[xe];for(let rt=0,ht=Fe.length;rt<ht;rt++){let xt=z(Fe[rt],re[rt],Ae);S?ke(xt.x,xt.y+T[h-1].y,T[h-1].x+le):ke(xt.x,xt.y,d+le)}}}Re(),Be();function Re(){let ee=s.length/3;if(u){let ue=0,le=U*ue;for(let Ae=0;Ae<Z;Ae++){let xe=qe[Ae];At(xe[2]+le,xe[1]+le,xe[0]+le)}ue=h+m*2,le=U*ue;for(let Ae=0;Ae<Z;Ae++){let xe=qe[Ae];At(xe[0]+le,xe[1]+le,xe[2]+le)}}else{for(let ue=0;ue<Z;ue++){let le=qe[ue];At(le[2],le[1],le[0])}for(let ue=0;ue<Z;ue++){let le=qe[ue];At(le[0]+U*h,le[1]+U*h,le[2]+U*h)}}n.addGroup(ee,s.length/3-ee,0)}function Be(){let ee=s.length/3,ue=0;ye(L,ue),ue+=L.length;for(let le=0,Ae=C.length;le<Ae;le++){let xe=C[le];ye(xe,ue),ue+=xe.length}n.addGroup(ee,s.length/3-ee,1)}function ye(ee,ue){let le=ee.length;for(;--le>=0;){let Ae=le,xe=le-1;xe<0&&(xe=ee.length-1);for(let Je=0,Fe=h+m*2;Je<Fe;Je++){let rt=U*Je,ht=U*(Je+1),xt=ue+Ae+rt,B=ue+xe+rt,Bt=ue+xe+ht,at=ue+Ae+ht;Ge(xt,B,Bt,at)}}}function ke(ee,ue,le){l.push(ee),l.push(ue),l.push(le)}function At(ee,ue,le){it(ee),it(ue),it(le);let Ae=s.length/3,xe=v.generateTopUV(n,s,Ae-3,Ae-2,Ae-1);pt(xe[0]),pt(xe[1]),pt(xe[2])}function Ge(ee,ue,le,Ae){it(ee),it(ue),it(Ae),it(ue),it(le),it(Ae);let xe=s.length/3,Je=v.generateSideWallUV(n,s,xe-6,xe-3,xe-2,xe-1);pt(Je[0]),pt(Je[1]),pt(Je[3]),pt(Je[1]),pt(Je[2]),pt(Je[3])}function it(ee){s.push(l[ee*3+0]),s.push(l[ee*3+1]),s.push(l[ee*3+2])}function pt(ee){r.push(ee.x),r.push(ee.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes,n=this.parameters.options;return Tg(t,n,e)}static fromJSON(e,t){let n=[];for(let r=0,a=e.shapes.length;r<a;r++){let o=t[e.shapes[r]];n.push(o)}let s=e.options.extrudePath;return s!==void 0&&(e.options.extrudePath=new tu[s.type]().fromJSON(s)),new i(n,e.options)}},wg={generateTopUV:function(i,e,t,n,s){let r=e[t*3],a=e[t*3+1],o=e[n*3],l=e[n*3+1],c=e[s*3],h=e[s*3+1];return[new te(r,a),new te(o,l),new te(c,h)]},generateSideWallUV:function(i,e,t,n,s,r){let a=e[t*3],o=e[t*3+1],l=e[t*3+2],c=e[n*3],h=e[n*3+1],d=e[n*3+2],u=e[s*3],f=e[s*3+1],p=e[s*3+2],_=e[r*3],m=e[r*3+1],g=e[r*3+2];return Math.abs(o-h)<Math.abs(a-c)?[new te(a,1-l),new te(c,1-d),new te(u,1-p),new te(_,1-g)]:[new te(o,1-l),new te(h,1-d),new te(f,1-p),new te(m,1-g)]}};function Tg(i,e,t){if(t.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){let r=i[n];t.shapes.push(r.uuid)}else t.shapes.push(i.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}var Mr=class i extends Tl{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}};var Sn=class i extends Nt{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(n),l=Math.floor(s),c=o+1,h=l+1,d=e/o,u=t/l,f=[],p=[],_=[],m=[];for(let g=0;g<h;g++){let v=g*u-a;for(let T=0;T<c;T++){let S=T*d-r;p.push(S,-v,0),_.push(0,0,1),m.push(T/o),m.push(1-g/l)}}for(let g=0;g<l;g++)for(let v=0;v<o;v++){let T=v+c*g,S=v+c*(g+1),E=v+1+c*(g+1),y=v+1+c*g;f.push(T,S,y),f.push(S,E,y)}this.setIndex(f),this.setAttribute("position",new ct(p,3)),this.setAttribute("normal",new ct(_,3)),this.setAttribute("uv",new ct(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}},Aa=class i extends Nt{constructor(e=.5,t=1,n=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:a},n=Math.max(3,n),s=Math.max(1,s);let o=[],l=[],c=[],h=[],d=e,u=(t-e)/s,f=new D,p=new te;for(let _=0;_<=s;_++){for(let m=0;m<=n;m++){let g=r+m/n*a;f.x=d*Math.cos(g),f.y=d*Math.sin(g),l.push(f.x,f.y,f.z),c.push(0,0,1),p.x=(f.x/t+1)/2,p.y=(f.y/t+1)/2,h.push(p.x,p.y)}d+=u}for(let _=0;_<s;_++){let m=_*(n+1);for(let g=0;g<n;g++){let v=g+m,T=v,S=v+n+1,E=v+n+2,y=v+1;o.push(T,S,y),o.push(S,E,y)}}this.setIndex(o),this.setAttribute("position",new ct(l,3)),this.setAttribute("normal",new ct(c,3)),this.setAttribute("uv",new ct(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}},As=class i extends Nt{constructor(e=new Ri([new te(0,.5),new te(-.5,-.5),new te(.5,-.5)]),t=12){super(),this.type="ShapeGeometry",this.parameters={shapes:e,curveSegments:t};let n=[],s=[],r=[],a=[],o=0,l=0;if(Array.isArray(e)===!1)c(e);else for(let h=0;h<e.length;h++)c(e[h]),this.addGroup(o,l,h),o+=l,l=0;this.setIndex(n),this.setAttribute("position",new ct(s,3)),this.setAttribute("normal",new ct(r,3)),this.setAttribute("uv",new ct(a,2));function c(h){let d=s.length/3,u=h.extractPoints(t),f=u.shape,p=u.holes;mn.isClockWise(f)===!1&&(f=f.reverse());for(let m=0,g=p.length;m<g;m++){let v=p[m];mn.isClockWise(v)===!0&&(p[m]=v.reverse())}let _=mn.triangulateShape(f,p);for(let m=0,g=p.length;m<g;m++){let v=p[m];f=f.concat(v)}for(let m=0,g=f.length;m<g;m++){let v=f[m];s.push(v.x,v.y,0),r.push(0,0,1),a.push(v.x,v.y)}for(let m=0,g=_.length;m<g;m++){let v=_[m],T=v[0]+d,S=v[1]+d,E=v[2]+d;n.push(T,S,E),l+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes;return Eg(t,e)}static fromJSON(e,t){let n=[];for(let s=0,r=e.shapes.length;s<r;s++){let a=t[e.shapes[s]];n.push(a)}return new i(n,e.curveSegments)}};function Eg(i,e){if(e.shapes=[],Array.isArray(i))for(let t=0,n=i.length;t<n;t++){let s=i[t];e.shapes.push(s.uuid)}else e.shapes.push(i.uuid);return e}var Ra=class i extends Nt{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let l=Math.min(a+o,Math.PI),c=0,h=[],d=new D,u=new D,f=[],p=[],_=[],m=[];for(let g=0;g<=n;g++){let v=[],T=g/n,S=a+T*o,E=e*Math.cos(S),y=Math.sqrt(e*e-E*E),x=0;g===0&&a===0?x=.5/t:g===n&&l===Math.PI&&(x=-.5/t);for(let w=0;w<=t;w++){let N=w/t,R=s+N*r;d.x=-y*Math.cos(R),d.y=E,d.z=y*Math.sin(R),p.push(d.x,d.y,d.z),u.copy(d).normalize(),_.push(u.x,u.y,u.z),m.push(N+x,1-T),v.push(c++)}h.push(v)}for(let g=0;g<n;g++)for(let v=0;v<t;v++){let T=h[g][v+1],S=h[g][v],E=h[g+1][v],y=h[g+1][v+1];(g!==0||a>0)&&f.push(T,S,y),(g!==n-1||l<Math.PI)&&f.push(S,E,y)}this.setIndex(f),this.setAttribute("position",new ct(p,3)),this.setAttribute("normal",new ct(_,3)),this.setAttribute("uv",new ct(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var Ca=class i extends Nt{constructor(e=1,t=.4,n=12,s=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:s,arc:r,thetaStart:a,thetaLength:o},n=Math.floor(n),s=Math.floor(s);let l=[],c=[],h=[],d=[],u=new D,f=new D,p=new D;for(let _=0;_<=n;_++){let m=a+_/n*o;for(let g=0;g<=s;g++){let v=g/s*r;f.x=(e+t*Math.cos(m))*Math.cos(v),f.y=(e+t*Math.cos(m))*Math.sin(v),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),u.x=e*Math.cos(v),u.y=e*Math.sin(v),p.subVectors(f,u).normalize(),h.push(p.x,p.y,p.z),d.push(g/s),d.push(_/n)}}for(let _=1;_<=n;_++)for(let m=1;m<=s;m++){let g=(s+1)*_+m-1,v=(s+1)*(_-1)+m-1,T=(s+1)*(_-1)+m,S=(s+1)*_+m;l.push(g,v,S),l.push(v,T,S)}this.setIndex(l),this.setAttribute("position",new ct(c,3)),this.setAttribute("normal",new ct(h,3)),this.setAttribute("uv",new ct(d,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}};var Pa=class extends ui{constructor(e){super(),this.isShadowMaterial=!0,this.type="ShadowMaterial",this.color=new Se(0),this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.fog=e.fog,this}};function Us(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];if(_f(s))s.isRenderTargetTexture?(He("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone();else if(Array.isArray(s))if(_f(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();e[t][n]=r}else e[t][n]=s.slice();else e[t][n]=s}}return e}function cn(i){let e={};for(let t=0;t<i.length;t++){let n=Us(i[t]);for(let s in n)e[s]=n[s]}return e}function _f(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function Ag(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Du(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:lt.workingColorSpace}var Di={clone:Us,merge:cn},Rg=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Cg=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Ht=class extends ui{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Rg,this.fragmentShader=Cg,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Us(e.uniforms),this.uniformsGroups=Ag(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let s=e.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=t[s.value]||null;break;case"c":this.uniforms[n].value=new Se().setHex(s.value);break;case"v2":this.uniforms[n].value=new te().fromArray(s.value);break;case"v3":this.uniforms[n].value=new D().fromArray(s.value);break;case"v4":this.uniforms[n].value=new St().fromArray(s.value);break;case"m3":this.uniforms[n].value=new Ze().fromArray(s.value);break;case"m4":this.uniforms[n].value=new mt().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Sr=class extends Ht{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Et=class extends ui{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Se(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Se(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=no,this.normalScale=new te(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new zn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};var Ia=class extends ui{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Se(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Se(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=no,this.normalScale=new te(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new zn,this.combine=Wl,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Ll=class extends ui{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Qf,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Dl=class extends ui{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function ar(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function rl(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var Qi=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let a;t:{i:if(!(e<s)){for(let o=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=t[++n],e<s)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=t[--n-1],e>=r)break e}a=n,n=0;break t}break n}for(;n<a;){let o=n+a>>>1;e<t[o]?a=o:n=o+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=n[r+a];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Nl=class extends Qi{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:jh,endingEnd:jh}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Qh:r=e,o=2*t-n;break;case eu:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Qh:a=e,l=2*n-t;break;case eu:a=1,l=n+s[1]-s[0];break;default:a=e-1,l=t}let c=(n-t)*.5,h=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this._offsetPrev,d=this._offsetNext,u=this._weightPrev,f=this._weightNext,p=(n-t)/(s-t),_=p*p,m=_*p,g=-u*m+2*u*_-u*p,v=(1+u)*m+(-1.5-2*u)*_+(-.5+u)*p+1,T=(-1-f)*m+(1.5+f)*_+.5*p,S=f*m-f*_;for(let E=0;E!==o;++E)r[E]=g*a[h+E]+v*a[c+E]+T*a[l+E]+S*a[d+E];return r}},Ul=class extends Qi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=(n-t)/(s-t),d=1-h;for(let u=0;u!==o;++u)r[u]=a[c+u]*d+a[l+u]*h;return r}},Fl=class extends Qi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},Ol=class extends Qi{interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this.inTangents,d=this.outTangents;if(!h||!d){let p=(n-t)/(s-t),_=1-p;for(let m=0;m!==o;++m)r[m]=a[c+m]*_+a[l+m]*p;return r}let u=o*2,f=e-1;for(let p=0;p!==o;++p){let _=a[c+p],m=a[l+p],g=f*u+p*2,v=d[g],T=d[g+1],S=e*u+p*2,E=h[S],y=h[S+1],x=Ig(n,t,v,E,s);r[p]=vp(x,_,T,y,m)}return r}};function vp(i,e,t,n,s){let r=1-i;return r*r*r*e+3*r*r*i*t+3*r*i*i*n+i*i*i*s}function Pg(i,e,t,n,s){let r=1-i;return 3*r*r*(t-e)+6*r*i*(n-t)+3*i*i*(s-n)}function Ig(i,e,t,n,s){let r=(i-e)/(s-e);for(let a=0;a<8;a++){let o=vp(r,e,t,n,s)-i;if(Math.abs(o)<1e-10)break;let l=Pg(r,e,t,n,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}var Ln=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=ar(t,this.TimeBufferType),this.values=ar(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:ar(e.times,Array),values:ar(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s),rl(e.settings)&&(n.settings={inTangents:ar(e.settings.inTangents,Array),outTangents:ar(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Fl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Ul(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Nl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Ol(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case ca:t=this.InterpolantFactoryMethodDiscrete;break;case yl:t=this.InterpolantFactoryMethodLinear;break;case cl:t=this.InterpolantFactoryMethodSmooth;break;case Kh:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return He("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return ca;case this.InterpolantFactoryMethodLinear:return yl;case this.InterpolantFactoryMethodSmooth:return cl;case this.InterpolantFactoryMethodBezier:return Kh}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e;rl(this.settings)&&(vf(this.settings.inTangents,e),vf(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e;rl(this.settings)&&(yf(this.settings.inTangents,e),yf(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<e;)++r;for(;a!==-1&&n[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(We("KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(We("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){We("KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){We("KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(s!==void 0&&_0(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){We("KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===cl,r=e.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=e[o],h=e[o+1];if(c!==h&&(o!==1||c!==e[0]))if(s)l=!0;else{let d=o*n,u=d-n,f=d+n;for(let p=0;p!==n;++p){let _=t[d+p];if(_!==t[u+p]||_!==t[f+p]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];let d=o*n,u=a*n;for(let f=0;f!==n;++f)t[u+f]=t[d+f]}++a}}if(r>0){e[a]=e[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,rl(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function vf(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]+=e}function yf(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]*=e}Ln.prototype.ValueTypeName="";Ln.prototype.TimeBufferType=Float32Array;Ln.prototype.ValueBufferType=Float32Array;Ln.prototype.DefaultInterpolation=yl;var es=class extends Ln{constructor(e,t,n){super(e,t,n)}};es.prototype.ValueTypeName="bool";es.prototype.ValueBufferType=Array;es.prototype.DefaultInterpolation=ca;es.prototype.InterpolantFactoryMethodLinear=void 0;es.prototype.InterpolantFactoryMethodSmooth=void 0;var Bl=class extends Ln{constructor(e,t,n,s){super(e,t,n,s)}};Bl.prototype.ValueTypeName="color";var kl=class extends Ln{constructor(e,t,n,s){super(e,t,n,s)}};kl.prototype.ValueTypeName="number";var zl=class extends Qi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-t)/(s-t),c=e*o;for(let h=c+o;c!==h;c+=4)Mn.slerpFlat(r,0,a,c-o,a,c,l);return r}},La=class extends Ln{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new zl(this.times,this.values,this.getValueSize(),e)}};La.prototype.ValueTypeName="quaternion";La.prototype.InterpolantFactoryMethodSmooth=void 0;var ts=class extends Ln{constructor(e,t,n){super(e,t,n)}};ts.prototype.ValueTypeName="string";ts.prototype.ValueBufferType=Array;ts.prototype.DefaultInterpolation=ca;ts.prototype.InterpolantFactoryMethodLinear=void 0;ts.prototype.InterpolantFactoryMethodSmooth=void 0;var Hl=class extends Ln{constructor(e,t,n,s){super(e,t,n,s)}};Hl.prototype.ValueTypeName="vector";var ru={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(bf(i)||(this.files[i]=e))},get:function(i){if(this.enabled!==!1&&!bf(i))return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};function bf(i){try{let e=i.slice(i.indexOf(":")+1);return new URL(e).protocol==="blob:"}catch{return!1}}var Gl=class{constructor(e,t,n){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,d){return c.push(h,d),this},this.removeHandler=function(h){let d=c.indexOf(h);return d!==-1&&c.splice(d,2),this},this.getHandler=function(h){for(let d=0,u=c.length;d<u;d+=2){let f=c[d],p=c[d+1];if(f.global&&(f.lastIndex=0),f.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},yp=new Gl,ns=class{constructor(e){this.manager=e!==void 0?e:yp,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};ns.DEFAULT_MATERIAL_NAME="__DEFAULT";var wi={},au=class extends Error{constructor(e,t){super(e),this.response=t}},wr=class extends ns{constructor(e){super(e),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=ru.get(`file:${e}`);if(r!==void 0){this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0);return}if(wi[e]!==void 0){wi[e].push({onLoad:t,onProgress:n,onError:s});return}wi[e]=[],wi[e].push({onLoad:t,onProgress:n,onError:s});let a=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",priority:this.priority,cache:this.cache,signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),o=this.mimeType,l=this.responseType;fetch(a).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&He("FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;let h=wi[e],d=c.body.getReader(),u=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),f=u?parseInt(u):0,p=f!==0,_=0,m=new ReadableStream({start(g){v();function v(){d.read().then(({done:T,value:S})=>{if(T)g.close();else{_+=S.byteLength;let E=new ProgressEvent("progress",{lengthComputable:p,loaded:_,total:f});for(let y=0,x=h.length;y<x;y++){let w=h[y];w.onProgress&&w.onProgress(E)}g.enqueue(S),v()}},T=>{g.error(T)})}}});return new Response(m)}else throw new au(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(h=>new DOMParser().parseFromString(h,o));case"json":return c.json();default:if(o==="")return c.text();{let d=/charset="?([^;"\s]*)"?/i.exec(o),u=d&&d[1]?d[1].toLowerCase():void 0,f=new TextDecoder(u);return c.arrayBuffer().then(p=>f.decode(p))}}}).then(c=>{ru.add(`file:${e}`,c);let h=wi[e];delete wi[e];for(let d=0,u=h.length;d<u;d++){let f=h[d];f.onLoad&&f.onLoad(c)}}).catch(c=>{let h=wi[e];if(h===void 0)throw this.manager.itemError(e),c;delete wi[e];for(let d=0,u=h.length;d<u;d++){let f=h[d];f.onError&&f.onError(c)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var Tr=class extends an{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Se(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},Da=class extends Tr{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(an.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Se(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Jh=new mt,Mf=new D,Sf=new D,Na=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new te(512,512),this.mapType=wn,this.map=null,this.mapPass=null,this.matrix=new mt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ji,this._frameExtents=new te(1,1),this._viewportCount=1,this._viewports=[new St(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Mf.setFromMatrixPosition(e.matrixWorld),t.position.copy(Mf),Sf.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Sf),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,s){Jh.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Jh,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;e.coordinateSystem===ur||e.reversedDepth?t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(Jh)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},al=new D,ol=new Mn,ai=new D,Ua=class extends an{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new mt,this.projectionMatrix=new mt,this.projectionMatrixInverse=new mt,this.coordinateSystem=kn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(al,ol,ai),ai.x===1&&ai.y===1&&ai.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(al,ol,ai.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){let s=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(al,ol,ai),ai.x===1&&ai.y===1&&ai.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(al,ol,ai.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}},Zi=new D,wf=new te,Tf=new te,rn=class extends Ua{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=fr*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(ra*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return fr*2*Math.atan(Math.tan(ra*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Zi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Zi.x,Zi.y).multiplyScalar(-e/Zi.z),Zi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Zi.x,Zi.y).multiplyScalar(-e/Zi.z)}getViewSize(e,t){return this.getViewBounds(e,wf,Tf),t.subVectors(Tf,wf)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(ra*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}};var ou=class extends Na{constructor(){super(new rn(90,1,.5,500)),this.isPointLightShadow=!0}},Rs=class extends Tr{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new ou}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},Cs=class extends Ua{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,a=n+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},lu=class extends Na{constructor(){super(new Cs(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Fa=class extends Tr{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(an.DEFAULT_UP),this.updateMatrix(),this.target=new an,this.shadow=new lu}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var or=-90,lr=1,Er=class extends an{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new rn(or,lr,e,t);s.layers=this.layers,this.add(s);let r=new rn(or,lr,e,t);r.layers=this.layers,this.add(r);let a=new rn(or,lr,e,t);a.layers=this.layers,this.add(a);let o=new rn(or,lr,e,t);o.layers=this.layers,this.add(o);let l=new rn(or,lr,e,t);l.layers=this.layers,this.add(l);let c=new rn(or,lr,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,l]=t;for(let c of t)this.remove(c);if(e===kn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===ur)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,d=e.getRenderTarget(),u=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let _=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let m=!1;e.isWebGLRenderer===!0?m=e.state.buffers.depth.getReversed():m=e.reversedDepthBuffer,e.setRenderTarget(n,0,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(n,4,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=_,e.setRenderTarget(n,5,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(d,u,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},Vl=class extends rn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},Oa=class{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(e){this._document=e,e.hidden!==void 0&&(this._pageVisibilityHandler=Lg.bind(this),e.addEventListener("visibilitychange",this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener("visibilitychange",this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(e){return this._timescale=e,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(e){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(e!==void 0?e:performance.now())-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}};function Lg(){this._document.hidden===!1&&this.reset()}var Nu="\\[\\]\\.:\\/",Dg=new RegExp("["+Nu+"]","g"),Uu="[^"+Nu+"]",Ng="[^"+Nu.replace("\\.","")+"]",Ug=/((?:WC+[\/:])*)/.source.replace("WC",Uu),Fg=/(WCOD+)?/.source.replace("WCOD",Ng),Og=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Uu),Bg=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Uu),kg=new RegExp("^"+Ug+Fg+Og+Bg+"$"),zg=["material","materials","bones","map"],ll=["__proto__","constructor","prototype"],cu=class{constructor(e,t,n){let s=n||Ct.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Ct=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Dg,"")}static parseTrackName(e){let t=kg.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);zg.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let l=n(o.children);if(l)return l}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){He("PropertyBinding: No target node found for track: "+this.path+".");return}if(ll.includes(n)||ll.includes(t.objectIndex)||ll.includes(s)||ll.includes(r)){We("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){We("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){We("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){We("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){We("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){We("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){We("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){We("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let a=e[s];if(a===void 0){let c=t.nodeName;We("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){We("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){We("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}if(a[r]===void 0){We("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",e);return}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Ct.Composite=cu;Ct.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Ct.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Ct.prototype.GetterByBindingType=[Ct.prototype._getValue_direct,Ct.prototype._getValue_array,Ct.prototype._getValue_arrayElement,Ct.prototype._getValue_toArray];Ct.prototype.SetterByBindingTypeAndVersioning=[[Ct.prototype._setValue_direct,Ct.prototype._setValue_direct_setNeedsUpdate,Ct.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ct.prototype._setValue_array,Ct.prototype._setValue_array_setNeedsUpdate,Ct.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ct.prototype._setValue_arrayElement,Ct.prototype._setValue_arrayElement_setNeedsUpdate,Ct.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ct.prototype._setValue_fromArray,Ct.prototype._setValue_fromArray_setNeedsUpdate,Ct.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var VM=new Float32Array(1);var Ef=new mt,Ba=class{constructor(e,t,n=0,s=1/0){this.ray=new ma(e,t),this.near=n,this.far=s,this.camera=null,this.layers=new mr,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):We("Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Ef.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Ef),this}intersectObject(e,t=!0,n=[]){return hu(e,this,n,t),n.sort(Af),n}intersectObjects(e,t=!0,n=[]){for(let s=0,r=e.length;s<r;s++)hu(e[s],this,n,t);return n.sort(Af),n}};function Af(i,e){return i.distance-e.distance}function hu(i,e,t,n){let s=!0;if(i.layers.test(e.layers)&&i.raycast(e,t)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let a=0,o=r.length;a<o;a++)hu(r[a],e,t,!0)}}var uu=class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=n,r[3]=s,this}},Rf=new te,Ar=class{constructor(e=new te(1/0,1/0),t=new te(-1/0,-1/0)){this.isBox2=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Rf.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=1/0,this.max.x=this.max.y=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y}getCenter(e){return this.isEmpty()?e.set(0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Rf).distanceTo(e)}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}};var ka=class{constructor(){this.type="ShapePath",this.color=new Se,this.subPaths=[],this.currentPath=null,this.userData={}}moveTo(e,t){return this.currentPath=new Ts,this.subPaths.push(this.currentPath),this.currentPath.moveTo(e,t),this}lineTo(e,t){return this.currentPath.lineTo(e,t),this}quadraticCurveTo(e,t,n,s){return this.currentPath.quadraticCurveTo(e,t,n,s),this}bezierCurveTo(e,t,n,s,r,a){return this.currentPath.bezierCurveTo(e,t,n,s,r,a),this}splineThru(e){return this.currentPath.splineThru(e),this}toShapes(){function e(l,c){let h=!1,d=c.length;for(let u=0,f=d-1;u<d;f=u++){let p=c[u],_=c[f];p.y>l.y!=_.y>l.y&&l.x<(_.x-p.x)*(l.y-p.y)/(_.y-p.y)+p.x&&(h=!h)}return h}function t(l,c){let h=c.getCenter(new te);if(e(h,l))return h;let d=h.y,u=[],f=l.length;for(let p=0;p<f;p++){let _=l[p],m=l[(p+1)%f];if(_.y>d!=m.y>d){let g=_.x+(d-_.y)*(m.x-_.x)/(m.y-_.y);u.push(g)}}return u.length>1&&(u.sort((p,_)=>p-_),h.x=(u[0]+u[1])/2),h}let n=this.userData.style&&this.userData.style.fillRule||"nonzero";n!=="nonzero"&&n!=="evenodd"&&(He('Fill-rule "'+n+'" is not supported, falling back to "nonzero".'),n="nonzero");let s=n==="nonzero"?(l=>l!==0):(l=>(l&1)!==0),r=[];for(let l of this.subPaths){let c=l.getPoints();if(c.length<3)continue;let h=mn.area(c);if(h===0)continue;let d=new Ar;for(let u=0;u<c.length;u++)d.expandByPoint(c[u]);r.push({subPath:l,points:c,boundingBox:d,interiorPoint:t(c,d),absArea:Math.abs(h),winding:h<0?-1:1,container:null,exclude:!1,role:null})}r.sort((l,c)=>c.absArea-l.absArea);for(let l=0;l<r.length;l++){let c=r[l],h=0;for(let d=l-1;d>=0;d--){let u=r[d];if(u.boundingBox.containsBox(c.boundingBox)&&e(c.interiorPoint,u.points)){c.container=u.exclude?u.container:u,h=u.winding,c.winding+=h;break}}s(c.winding)===s(h)&&(c.exclude=!0)}for(let l of r)l.exclude||(l.role=l.container===null||l.container.role==="hole"?"outer":"hole");let a=[],o=new Map;for(let l of r){if(l.exclude||l.role!=="outer")continue;let c=new Ri;c.curves=l.subPath.curves,a.push(c),o.set(l,c)}for(let l of r){if(l.exclude||l.role!=="hole")continue;let c=o.get(l.container);if(!c)continue;let h=new Ts;h.curves=l.subPath.curves,c.holes.push(h)}return a}};function Fu(i,e,t,n){let s=Hg(n);switch(t){case Su:return i*e;case Zl:return i*e/s.components*s.byteLength;case Jl:return i*e/s.components*s.byteLength;case rs:return i*e*2/s.components*s.byteLength;case Kl:return i*e*2/s.components*s.byteLength;case wu:return i*e*3/s.components*s.byteLength;case Qn:return i*e*4/s.components*s.byteLength;case jl:return i*e*4/s.components*s.byteLength;case Ja:case Ka:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case ja:case Qa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case ec:case nc:return Math.max(i,16)*Math.max(e,8)/4;case Ql:case tc:return Math.max(i,8)*Math.max(e,8)/2;case ic:case sc:case ac:case oc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case rc:case eo:case lc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case cc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case hc:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case uc:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case dc:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case fc:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case pc:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case mc:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case gc:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case xc:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case _c:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case vc:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case yc:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case bc:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case Mc:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Sc:case wc:case Tc:return Math.ceil(i/4)*Math.ceil(e/4)*16;case Ec:case Ac:return Math.ceil(i/4)*Math.ceil(e/4)*8;case to:case Rc:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Hg(i){switch(i){case wn:case vu:return{byteLength:1,components:1};case Pr:case yu:case Yt:return{byteLength:2,components:1};case $l:case Yl:return{byteLength:2,components:4};case jn:case ql:case vn:return{byteLength:4,components:1};case bu:case Mu:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?He("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function Gp(){let i=null,e=!1,t=null,n=null;function s(r,a){n=i.requestAnimationFrame(s),t(r,a)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function Yg(i){let e=new WeakMap;function t(l,c){let h=l.array,d=l.usage,u=h.byteLength,f=i.createBuffer();i.bindBuffer(c,f),i.bufferData(c,h,d),l.onUploadCallback();let p;if(h instanceof Float32Array)p=i.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)p=i.HALF_FLOAT;else if(h instanceof Uint16Array)p=i.UNSIGNED_SHORT;else if(h instanceof Int16Array)p=i.SHORT;else if(h instanceof Uint32Array)p=i.UNSIGNED_INT;else if(h instanceof Int32Array)p=i.INT;else if(h instanceof Int8Array)p=i.BYTE;else if(h instanceof Uint8Array)p=i.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)p=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:f,type:p,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:u}}function n(l,c,h){let d=c.array,u=c.updateRanges;if(i.bindBuffer(h,l),u.length===0)i.bufferSubData(h,0,d);else{u.sort(s);let f=0;for(let p=1;p<u.length;p++){let _=u[f],m=u[p];m.start<=_.start+_.count+1?_.count=Math.max(_.count,m.start+m.count-_.start):(++f,u[f]=m)}u.length=f+1;for(let p=0,_=u.length;p<_;p++){let m=u[p];i.bufferSubData(h,m.start*d.BYTES_PER_ELEMENT,d,m.start,m.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(l,c){return l.start-c.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),e.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);let c=e.get(l);c&&(i.deleteBuffer(c.buffer),e.delete(l))}function o(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){let d=e.get(l);(!d||d.version<l.version)&&e.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}let h=e.get(l);if(h===void 0)e.set(l,t(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,l,c),h.version=l.version}}return{get:r,remove:a,update:o}}var Zg=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Jg=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Kg=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,jg=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Qg=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,ex=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,tx=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,nx=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,ix=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,sx=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,rx=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,ax=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,ox=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,lx=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,cx=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,hx=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,ux=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,dx=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,fx=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,px=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,mx=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,gx=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,xx=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,_x=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,vx=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,yx=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,bx=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Mx=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Sx=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,wx="gl_FragColor = linearToOutputTexel( gl_FragColor );",Tx=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Ex=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,Ax=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Rx=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Cx=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Px=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Ix=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Lx=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Dx=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Nx=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Ux=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Fx=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Ox=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Bx=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,kx=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,zx=`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,Hx=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Gx=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Vx=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Wx=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Xx=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,qx=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,$x=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Yx=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Zx=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Jx=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,Kx=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,jx=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Qx=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,e_=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,t_=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,n_=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,i_=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,s_=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,r_=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,a_=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,o_=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,l_=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,c_=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,h_=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,u_=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,d_=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,f_=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,p_=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,m_=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,g_=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,x_=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,__=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,v_=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,y_=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,b_=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,M_=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,S_=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,w_=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,T_=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,E_=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,A_=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,R_=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,C_=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,P_=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,I_=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,L_=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,D_=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,N_=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,U_=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,F_=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,O_=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,B_=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,k_=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,z_=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,H_=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,G_=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,V_=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,W_=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,X_=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,q_=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,$_=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Y_=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Z_=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,J_=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,K_=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,j_=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Q_=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ev=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,tv=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,nv=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,iv=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,sv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,rv=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,av=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,ov=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,lv=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,cv=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,hv=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,uv=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,dv=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,fv=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,pv=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,mv=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,gv=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,xv=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,_v=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,vv=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,yv=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,bv=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Mv=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Sv=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,wv=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Tv=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Ev=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Av=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,nt={alphahash_fragment:Zg,alphahash_pars_fragment:Jg,alphamap_fragment:Kg,alphamap_pars_fragment:jg,alphatest_fragment:Qg,alphatest_pars_fragment:ex,aomap_fragment:tx,aomap_pars_fragment:nx,batching_pars_vertex:ix,batching_vertex:sx,begin_vertex:rx,beginnormal_vertex:ax,bsdfs:ox,iridescence_fragment:lx,bumpmap_pars_fragment:cx,clipping_planes_fragment:hx,clipping_planes_pars_fragment:ux,clipping_planes_pars_vertex:dx,clipping_planes_vertex:fx,color_fragment:px,color_pars_fragment:mx,color_pars_vertex:gx,color_vertex:xx,common:_x,defaultnormal_vertex:vx,displacementmap_pars_vertex:yx,displacementmap_vertex:bx,emissivemap_fragment:Mx,emissivemap_pars_fragment:Sx,colorspace_fragment:wx,colorspace_pars_fragment:Tx,envmap_fragment:Ex,envmap_common_pars_fragment:Ax,envmap_pars_fragment:Rx,envmap_pars_vertex:Cx,envmap_physical_pars_fragment:zx,envmap_vertex:Px,fog_vertex:Ix,fog_pars_vertex:Lx,fog_fragment:Dx,fog_pars_fragment:Nx,gradientmap_pars_fragment:Ux,lightmap_pars_fragment:Fx,lights_lambert_fragment:Ox,lights_lambert_pars_fragment:Bx,lights_pars_begin:kx,lights_toon_fragment:Hx,lights_toon_pars_fragment:Gx,lights_phong_fragment:Vx,lights_phong_pars_fragment:Wx,lights_physical_fragment:Xx,lights_physical_pars_fragment:qx,lights_fragment_begin:$x,lights_fragment_maps:Yx,lights_fragment_end:Zx,lightprobes_pars_fragment:Jx,logdepthbuf_fragment:Kx,logdepthbuf_pars_fragment:jx,logdepthbuf_pars_vertex:Qx,logdepthbuf_vertex:e_,map_fragment:t_,map_pars_fragment:n_,map_particle_fragment:i_,map_particle_pars_fragment:s_,metalnessmap_fragment:r_,metalnessmap_pars_fragment:a_,morphinstance_vertex:o_,morphcolor_vertex:l_,morphnormal_vertex:c_,morphtarget_pars_vertex:h_,morphtarget_vertex:u_,normal_fragment_begin:d_,normal_fragment_maps:f_,normal_pars_fragment:p_,normal_pars_vertex:m_,normal_vertex:g_,normalmap_pars_fragment:x_,clearcoat_normal_fragment_begin:__,clearcoat_normal_fragment_maps:v_,clearcoat_pars_fragment:y_,iridescence_pars_fragment:b_,opaque_fragment:M_,packing:S_,premultiplied_alpha_fragment:w_,project_vertex:T_,dithering_fragment:E_,dithering_pars_fragment:A_,roughnessmap_fragment:R_,roughnessmap_pars_fragment:C_,shadowmap_pars_fragment:P_,shadowmap_pars_vertex:I_,shadowmap_vertex:L_,shadowmask_pars_fragment:D_,skinbase_vertex:N_,skinning_pars_vertex:U_,skinning_vertex:F_,skinnormal_vertex:O_,specularmap_fragment:B_,specularmap_pars_fragment:k_,tonemapping_fragment:z_,tonemapping_pars_fragment:H_,transmission_fragment:G_,transmission_pars_fragment:V_,uv_pars_fragment:W_,uv_pars_vertex:X_,uv_vertex:q_,worldpos_vertex:$_,background_vert:Y_,background_frag:Z_,backgroundCube_vert:J_,backgroundCube_frag:K_,cube_vert:j_,cube_frag:Q_,depth_vert:ev,depth_frag:tv,distance_vert:nv,distance_frag:iv,equirect_vert:sv,equirect_frag:rv,linedashed_vert:av,linedashed_frag:ov,meshbasic_vert:lv,meshbasic_frag:cv,meshlambert_vert:hv,meshlambert_frag:uv,meshmatcap_vert:dv,meshmatcap_frag:fv,meshnormal_vert:pv,meshnormal_frag:mv,meshphong_vert:gv,meshphong_frag:xv,meshphysical_vert:_v,meshphysical_frag:vv,meshtoon_vert:yv,meshtoon_frag:bv,points_vert:Mv,points_frag:Sv,shadow_vert:wv,shadow_frag:Tv,sprite_vert:Ev,sprite_frag:Av},ao=class extends Ot{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new xa(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new on(5,5,5),r=new Ht({name:"CubemapFromEquirect",uniforms:Us(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Gt,blending:Pi});r.uniforms.tEquirect.value=t;let a=new Ue(s,r),o=t.minFilter;return t.minFilter===Ls&&(t.minFilter=gn),new Er(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}},Ic=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new Er(1,10,null),this._boxMesh=new Ue(new on(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===Ii||e.mapping===ss?(this._cubemapMaterial===null&&(this._cubemapMaterial=Mp(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=bp(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=e,r.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Mp(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=bp(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function Lc(i,e,t){return new ao(i,{minFilter:Ls,generateMipmaps:e,type:Yt,colorSpace:ha,depthBuffer:t})}function Dr(i,e,t){return new Ht({name:i,uniforms:e,vertexShader:nt.cube_vert,fragmentShader:t,side:Gt,blending:Pi,depthTest:!1,depthWrite:!1})}function bp(i){return Dr(i+"EquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Mp(i){return Dr(i+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var Rv=256,Sp=256,Cv=512,ku=class{constructor(e){this._cubeMapGenerator=new Ic(e,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){let s=t*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,a=Math.min(Math.max(io(6/r),16),Rv),o=Math.min(2*a,Sp),l=2/o,c=2/a,h=Math.max(Math.sqrt(Math.max(r*r-c*c/3-l*l/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=Lc(a,!1,!1),n.texture.minFilter=gn);let d=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=Pv());let u=this._blurMaterial.uniforms;return u.envMap.value=d.texture,u.falloff.value=-.5/(h*h),u.level.value=Math.log2(d.width/o),u.sourceSize.value=o,u.radius.value=a>16?Math.ceil(4*h/l):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,s=e.mapping===Ii||e.mapping===ss?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(io(s),Sp),Cv);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=Lc(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}};function Pv(){return Dr("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}var we={common:{diffuse:{value:new Se(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ze},alphaMap:{value:null},alphaMapTransform:{value:new Ze},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ze}},envmap:{envMap:{value:null},envMapRotation:{value:new Ze},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ze}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ze}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ze},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ze},normalScale:{value:new te(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ze},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ze}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ze}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ze}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Se(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Se(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ze},alphaTest:{value:0},uvTransform:{value:new Ze}},sprite:{diffuse:{value:new Se(16777215)},opacity:{value:1},center:{value:new te(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ze},alphaMap:{value:null},alphaMapTransform:{value:new Ze},alphaTest:{value:0}}},Dn={basic:{uniforms:cn([we.common,we.specularmap,we.envmap,we.aomap,we.lightmap,we.fog]),vertexShader:nt.meshbasic_vert,fragmentShader:nt.meshbasic_frag},lambert:{uniforms:cn([we.common,we.specularmap,we.envmap,we.aomap,we.lightmap,we.emissivemap,we.bumpmap,we.normalmap,we.displacementmap,we.fog,we.lights,{emissive:{value:new Se(0)},envMapIntensity:{value:1}}]),vertexShader:nt.meshlambert_vert,fragmentShader:nt.meshlambert_frag},phong:{uniforms:cn([we.common,we.specularmap,we.envmap,we.aomap,we.lightmap,we.emissivemap,we.bumpmap,we.normalmap,we.displacementmap,we.fog,we.lights,{emissive:{value:new Se(0)},specular:{value:new Se(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:nt.meshphong_vert,fragmentShader:nt.meshphong_frag},standard:{uniforms:cn([we.common,we.envmap,we.aomap,we.lightmap,we.emissivemap,we.bumpmap,we.normalmap,we.displacementmap,we.roughnessmap,we.metalnessmap,we.fog,we.lights,{emissive:{value:new Se(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:nt.meshphysical_vert,fragmentShader:nt.meshphysical_frag},toon:{uniforms:cn([we.common,we.aomap,we.lightmap,we.emissivemap,we.bumpmap,we.normalmap,we.displacementmap,we.gradientmap,we.fog,we.lights,{emissive:{value:new Se(0)}}]),vertexShader:nt.meshtoon_vert,fragmentShader:nt.meshtoon_frag},matcap:{uniforms:cn([we.common,we.bumpmap,we.normalmap,we.displacementmap,we.fog,{matcap:{value:null}}]),vertexShader:nt.meshmatcap_vert,fragmentShader:nt.meshmatcap_frag},points:{uniforms:cn([we.points,we.fog]),vertexShader:nt.points_vert,fragmentShader:nt.points_frag},dashed:{uniforms:cn([we.common,we.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:nt.linedashed_vert,fragmentShader:nt.linedashed_frag},depth:{uniforms:cn([we.common,we.displacementmap]),vertexShader:nt.depth_vert,fragmentShader:nt.depth_frag},normal:{uniforms:cn([we.common,we.bumpmap,we.normalmap,we.displacementmap,{opacity:{value:1}}]),vertexShader:nt.meshnormal_vert,fragmentShader:nt.meshnormal_frag},sprite:{uniforms:cn([we.sprite,we.fog]),vertexShader:nt.sprite_vert,fragmentShader:nt.sprite_frag},background:{uniforms:{uvTransform:{value:new Ze},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:nt.background_vert,fragmentShader:nt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ze}},vertexShader:nt.backgroundCube_vert,fragmentShader:nt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:nt.cube_vert,fragmentShader:nt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:nt.equirect_vert,fragmentShader:nt.equirect_frag},distance:{uniforms:cn([we.common,we.displacementmap,{referencePosition:{value:new D},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:nt.distance_vert,fragmentShader:nt.distance_frag},shadow:{uniforms:cn([we.lights,we.fog,{color:{value:new Se(0)},opacity:{value:1}}]),vertexShader:nt.shadow_vert,fragmentShader:nt.shadow_frag}};Dn.physical={uniforms:cn([Dn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ze},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ze},clearcoatNormalScale:{value:new te(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ze},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Ze},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ze},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ze},sheen:{value:0},sheenColor:{value:new Se(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ze},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ze},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ze},transmissionSamplerSize:{value:new te},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ze},attenuationDistance:{value:0},attenuationColor:{value:new Se(0)},specularColor:{value:new Se(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ze},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ze},anisotropyVector:{value:new te},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ze}}]),vertexShader:nt.meshphysical_vert,fragmentShader:nt.meshphysical_frag};var Cc={r:0,b:0,g:0},Iv=new mt,Vp=new Ze;Vp.set(-1,0,0,0,1,0,0,0,1);function Lv(i,e,t,n,s,r){let a=new Se(0),o=s===!0?0:1,l,c,h=null,d=0,u=null,f=new WeakMap,p=null;function _(E){let y=E.isScene===!0?E.background:null;if(y&&y.isTexture){let x=y.mapping;(x===Ii||x===ss||x===Ya||x===Za)&&E.backgroundBlurriness>0&&y.isPMREMTexture===!1?y=m(E):y=e.get(y)}return y}function m(E){let y=E.background,x=f.get(E);x===void 0&&(x={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){x.texture.removeEventListener("dispose",x.onTextureDispose),x.texture=null,x.renderTarget.dispose(),x.renderTarget=null}},f.set(E,x));let w=E.backgroundBlurriness;if(x.texture!==y||x.version!==y.pmremVersion||x.blurriness!==w){let N=y.image;if(!(N&&(y.isCubeTexture===!0?N.length===6&&N.includes(void 0)===!1:N.height>0)))return null;p===null&&(p=new ku(i)),x.renderTarget=p.fromTexture(y,w,x.renderTarget),x.texture!==y&&(x.texture!==null&&x.texture.removeEventListener("dispose",x.onTextureDispose),y.addEventListener("dispose",x.onTextureDispose),x.texture=y),x.version=y.pmremVersion,x.blurriness=w}return x.renderTarget.texture}function g(E){let y=!1,x=_(E);x===null?T(a,o):x&&x.isColor&&(T(x,1),y=!0);let w=i.xr.getEnvironmentBlendMode();w==="additive"?t.buffers.color.setClear(0,0,0,1,r):w==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(i.autoClear||y)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function v(E,y){let x=_(y);x&&x.isCubeTexture?(c===void 0&&(c=new Ue(new on(1,1,1),new Ht({name:"BackgroundCubeMaterial",uniforms:Us(Dn.backgroundCube.uniforms),vertexShader:Dn.backgroundCube.vertexShader,fragmentShader:Dn.backgroundCube.fragmentShader,side:Gt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(w,N,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=x,c.material.uniforms.backgroundBlurriness.value=y.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Iv.makeRotationFromEuler(y.backgroundRotation)).transpose(),x.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Vp),c.material.toneMapped=lt.getTransfer(x.colorSpace)!==_t,(h!==x||d!==x.version||u!==i.toneMapping)&&(c.material.needsUpdate=!0,h=x,d=x.version,u=i.toneMapping),c.layers.enableAll(),E.unshift(c,c.geometry,c.material,0,0,null)):x&&x.isTexture&&(l===void 0&&(l=new Ue(new Sn(2,2),new Ht({name:"BackgroundMaterial",uniforms:Us(Dn.background.uniforms),vertexShader:Dn.background.vertexShader,fragmentShader:Dn.background.fragmentShader,side:is,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=x,l.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,l.material.toneMapped=lt.getTransfer(x.colorSpace)!==_t,x.matrixAutoUpdate===!0&&x.updateMatrix(),l.material.uniforms.uvTransform.value.copy(x.matrix),(h!==x||d!==x.version||u!==i.toneMapping)&&(l.material.needsUpdate=!0,h=x,d=x.version,u=i.toneMapping),l.layers.enableAll(),E.unshift(l,l.geometry,l.material,0,0,null))}function T(E,y){E.getRGB(Cc,Du(i)),t.buffers.color.setClear(Cc.r,Cc.g,Cc.b,y,r)}function S(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),f=new WeakMap,p!==null&&(p.dispose(),p=null)}return{getClearColor:function(){return a},setClearColor:function(E,y=1){a.set(E),o=y,T(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(E){o=E,T(a,o)},render:g,addToRenderList:v,dispose:S}}function Dv(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=u(null),r=s,a=!1;function o(C,F,P,k,L){let z=!1,U=d(C,k,P,F);r!==U&&(r=U,c(r.object)),z=f(C,k,P,L),z&&p(C,k,P,L),L!==null&&e.update(L,i.ELEMENT_ARRAY_BUFFER),(z||a)&&(a=!1,S(C,F,P,k),L!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(L).buffer))}function l(){return i.createVertexArray()}function c(C){return i.bindVertexArray(C)}function h(C){return i.deleteVertexArray(C)}function d(C,F,P,k){let L=k.wireframe===!0,z=n[F.id];z===void 0&&(z={},n[F.id]=z);let U=C.isInstancedMesh===!0?C.id:0,X=z[U];X===void 0&&(X={},z[U]=X);let H=X[P.id];H===void 0&&(H={},X[P.id]=H);let Y=H[L];return Y===void 0&&(Y=u(l()),H[L]=Y),Y}function u(C){let F=[],P=[],k=[];for(let L=0;L<t;L++)F[L]=0,P[L]=0,k[L]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:F,enabledAttributes:P,attributeDivisors:k,object:C,attributes:{},index:null}}function f(C,F,P,k){let L=r.attributes,z=F.attributes,U=0,X=P.getAttributes();for(let H in X)if(X[H].location>=0){let re=L[H],Ee=z[H];if(Ee===void 0&&(H==="instanceMatrix"&&C.instanceMatrix&&(Ee=C.instanceMatrix),H==="instanceColor"&&C.instanceColor&&(Ee=C.instanceColor)),re===void 0||re.attribute!==Ee||Ee&&re.data!==Ee.data)return!0;U++}return r.attributesNum!==U||r.index!==k}function p(C,F,P,k){let L={},z=F.attributes,U=0,X=P.getAttributes();for(let H in X)if(X[H].location>=0){let re=z[H];re===void 0&&(H==="instanceMatrix"&&C.instanceMatrix&&(re=C.instanceMatrix),H==="instanceColor"&&C.instanceColor&&(re=C.instanceColor));let Ee={};Ee.attribute=re,re&&re.data&&(Ee.data=re.data),L[H]=Ee,U++}r.attributes=L,r.attributesNum=U,r.index=k}function _(){let C=r.newAttributes;for(let F=0,P=C.length;F<P;F++)C[F]=0}function m(C){g(C,0)}function g(C,F){let P=r.newAttributes,k=r.enabledAttributes,L=r.attributeDivisors;P[C]=1,k[C]===0&&(i.enableVertexAttribArray(C),k[C]=1),L[C]!==F&&(i.vertexAttribDivisor(C,F),L[C]=F)}function v(){let C=r.newAttributes,F=r.enabledAttributes;for(let P=0,k=F.length;P<k;P++)F[P]!==C[P]&&(i.disableVertexAttribArray(P),F[P]=0)}function T(C,F,P,k,L,z,U){U===!0?i.vertexAttribIPointer(C,F,P,L,z):i.vertexAttribPointer(C,F,P,k,L,z)}function S(C,F,P,k){_();let L=k.attributes,z=P.getAttributes(),U=F.defaultAttributeValues;for(let X in z){let H=z[X];if(H.location>=0){let Y=L[X];if(Y===void 0&&(X==="instanceMatrix"&&C.instanceMatrix&&(Y=C.instanceMatrix),X==="instanceColor"&&C.instanceColor&&(Y=C.instanceColor)),Y!==void 0){let re=Y.normalized,Ee=Y.itemSize,qe=e.get(Y);if(qe===void 0)continue;let Z=qe.buffer,ve=qe.type,Re=qe.bytesPerElement,Be=ve===i.INT||ve===i.UNSIGNED_INT||Y.gpuType===ql;if(Y.isInterleavedBufferAttribute){let ye=Y.data,ke=ye.isInterleavedBuffer===!0?ye.stride:ye.itemSize,At=Y.offset;if(ye.isInstancedInterleavedBuffer||ye.isInstancedBufferAttribute){for(let Ge=0;Ge<H.locationSize;Ge++)g(H.location+Ge,ye.meshPerAttribute);C.isInstancedMesh!==!0&&k._maxInstanceCount===void 0&&(k._maxInstanceCount=ye.meshPerAttribute*ye.count)}else for(let Ge=0;Ge<H.locationSize;Ge++)m(H.location+Ge);i.bindBuffer(i.ARRAY_BUFFER,Z);for(let Ge=0;Ge<H.locationSize;Ge++)T(H.location+Ge,Ee/H.locationSize,ve,re,ke*Re,(At+Ee/H.locationSize*Ge)*Re,Be)}else{if(Y.isInstancedBufferAttribute){for(let ye=0;ye<H.locationSize;ye++)g(H.location+ye,Y.meshPerAttribute);C.isInstancedMesh!==!0&&k._maxInstanceCount===void 0&&(k._maxInstanceCount=Y.meshPerAttribute*Y.count)}else for(let ye=0;ye<H.locationSize;ye++)m(H.location+ye);i.bindBuffer(i.ARRAY_BUFFER,Z);for(let ye=0;ye<H.locationSize;ye++)T(H.location+ye,Ee/H.locationSize,ve,re,Ee*Re,Ee/H.locationSize*ye*Re,Be)}}else if(U!==void 0){let re=U[X];if(re!==void 0)switch(re.length){case 2:i.vertexAttrib2fv(H.location,re);break;case 3:i.vertexAttrib3fv(H.location,re);break;case 4:i.vertexAttrib4fv(H.location,re);break;default:i.vertexAttrib1fv(H.location,re)}}}}v()}function E(){N();for(let C in n){let F=n[C];for(let P in F){let k=F[P];for(let L in k){let z=k[L];for(let U in z)h(z[U].object),delete z[U];delete k[L]}}delete n[C]}}function y(C){if(n[C.id]===void 0)return;let F=n[C.id];for(let P in F){let k=F[P];for(let L in k){let z=k[L];for(let U in z)h(z[U].object),delete z[U];delete k[L]}}delete n[C.id]}function x(C){for(let F in n){let P=n[F];for(let k in P){let L=P[k];if(L[C.id]===void 0)continue;let z=L[C.id];for(let U in z)h(z[U].object),delete z[U];delete L[C.id]}}}function w(C){for(let F in n){let P=n[F],k=C.isInstancedMesh===!0?C.id:0,L=P[k];if(L!==void 0){for(let z in L){let U=L[z];for(let X in U)h(U[X].object),delete U[X];delete L[z]}delete P[k],Object.keys(P).length===0&&delete n[F]}}}function N(){R(),a=!0,r!==s&&(r=s,c(r.object))}function R(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:N,resetDefaultState:R,dispose:E,releaseStatesOfGeometry:y,releaseStatesOfObject:w,releaseStatesOfProgram:x,initAttributes:_,enableAttribute:m,disableUnusedAttributes:v}}function Nv(i,e,t){let n;function s(l){n=l}function r(l,c){i.drawArrays(n,l,c),t.update(c,n,1)}function a(l,c,h){h!==0&&(i.drawArraysInstanced(n,l,c,h),t.update(c,n,h))}function o(l,c,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let u=0;for(let f=0;f<h;f++)u+=c[f];t.update(u,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function Uv(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let x=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(x){return!(x!==Qn&&n.convert(x)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(x){let w=x===Yt&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(x!==wn&&x!==vn&&!w&&n.convert(x)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(x){if(x==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";x="mediump"}return x==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&(He("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let d=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),u=t.logarithmicDepthBuffer===!0&&d===!1;t.reversedDepthBuffer===!0&&d===!1&&He("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&d===!0&&He("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),p=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),g=i.getParameter(i.MAX_VERTEX_ATTRIBS),v=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),T=i.getParameter(i.MAX_VARYING_VECTORS),S=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),E=i.getParameter(i.MAX_SAMPLES),y=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:d,maxTextures:f,maxVertexTextures:p,maxTextureSize:_,maxCubemapSize:m,maxAttributes:g,maxVertexUniforms:v,maxVaryings:T,maxFragmentUniforms:S,maxSamples:E,samples:y}}function Fv(i){let e=this,t=null,n=0,s=!1,r=!1,a=new Pn,o=new Ze,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,u){let f=d.length!==0||u||n!==0||s;return s=u,n=d.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,u){t=h(d,u,0)},this.setState=function(d,u,f){let p=d.clippingPlanes,_=d.clipIntersection,m=d.clipShadows,g=i.get(d);if(!s||p===null||p.length===0||r&&!m)r?h(null):c();else{let v=r?0:n,T=v*4,S=g.clippingState||null;l.value=S,S=h(p,u,T,f);for(let E=0;E!==T;++E)S[E]=t[E];g.clippingState=S,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=v}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(d,u,f,p){let _=d!==null?d.length:0,m=null;if(_!==0){if(m=l.value,p!==!0||m===null){let g=f+_*4,v=u.matrixWorldInverse;o.getNormalMatrix(v),(m===null||m.length<g)&&(m=new Float32Array(g));for(let T=0,S=f;T!==_;++T,S+=4)a.copy(d[T]).applyMatrix4(v,o),a.normal.toArray(m,S),m[S+3]=a.constant}l.value=m,l.needsUpdate=!0}return e.numPlanes=_,e.numIntersection=0,m}}var wp=256,Ov=3,Bv=20,Wp=256,Xp=16,kv=3,zv=new D,Hv=new Se,Lr=class i{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new Ic(e,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,s=100,r={}){let{size:a=256,position:o=zv}=r,l=this._renderer;this._setSize(a);let c=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);let d=l.autoClear,u=l.autoClearColor,f=l.autoClearDepth,p=l.autoClearStencil,_=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,_===null&&(e.background=l.getClearColor(Hv));let m=new Er(n,s,h);return m.position.copy(o),m.update(l,e),l.autoClear=d,l.autoClearColor=u,l.autoClearDepth=f,l.autoClearStencil=p,e.background=_,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(wp,io(e))}_fromTexture(e,t){e.mapping===Ii||e.mapping===ss?this._setSize(e.image.length===0?wp:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=Lc(e,!1,!1),n=Math.log2(e)-Ov;for(let s=0;s<=n;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Lc(t,!0,e)),this._sourceTarget}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=Gv(),this._integrationMaterial=Vv());let t=this._cubeSize,n=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/Xp);for(let a=0;a<=n;a++){let o=i.lodToRoughness(a,n);if(a>n-kv)r.roughness.value=o,this._cubeMapGenerator.render(e,a,this._integrationMaterial);else{let l=o>0?Math.log2(t)+.5*Math.log2(6/(Wp*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=l,this._cubeMapGenerator.render(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Wv());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(e,0,n),s.envMap.value=e.texture,this._cubeMapGenerator.render(r,0,n)}};function Gv(){return Dr("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Wp}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Vv(){return Dr("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Xp}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Wv(){return Dr("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Bv}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Xv(i){let e=new WeakMap,t=new WeakMap,n=null;function s(u,f=!1){return u==null?null:f?a(u):r(u)}function r(u){if(u&&u.isTexture){let f=u.mapping;if(f===Ya||f===Za)if(e.has(u)){let p=e.get(u).texture;return o(p,u.mapping)}else{let p=u.image;if(p&&p.height>0){let _=new ao(p.height);return _.fromEquirectangularTexture(i,u),e.set(u,_),u.addEventListener("dispose",c),o(_.texture,u.mapping)}else return null}}return u}function a(u){if(u&&u.isTexture&&u.isPMREMTexture!==!0){let f=u.mapping,p=f===Ya||f===Za,_=f===Ii||f===ss;if(p||_){let m=t.get(u),g=m!==void 0?m.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==g)return n===null&&(n=new Lr(i)),m=p?n.fromEquirectangular(u,m):n.fromCubemap(u,m),m.texture.pmremVersion=u.pmremVersion,t.set(u,m),m.texture;if(m!==void 0)return m.texture;{let v=u.image;return p&&v&&v.height>0||_&&v&&l(v)?(n===null&&(n=new Lr(i)),m=p?n.fromEquirectangular(u):n.fromCubemap(u),m.texture.pmremVersion=u.pmremVersion,t.set(u,m),u.addEventListener("dispose",h),m.texture):null}}}return u}function o(u,f){return f===Ya?u.mapping=Ii:f===Za&&(u.mapping=ss),u}function l(u){let f=0,p=6;for(let _=0;_<p;_++)u[_]!==void 0&&f++;return f===p}function c(u){let f=u.target;f.removeEventListener("dispose",c);let p=e.get(f);p!==void 0&&(e.delete(f),p.dispose())}function h(u){let f=u.target;f.removeEventListener("dispose",h);let p=t.get(f);p!==void 0&&(t.delete(f),p.dispose())}function d(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:d}}function qv(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&li("WebGLRenderer: "+n+" extension not supported."),s}}}function $v(i,e,t,n){let s={},r=new WeakMap,a=new FinalizationRegistry(p=>delete s[p]);function o(p){l(p.target)}function l(p){p.index!==null&&e.remove(p.index);for(let m in p.attributes)e.remove(p.attributes[m]);p.removeEventListener("dispose",o),delete s[p.id],a.unregister(p);let _=r.get(p);_&&(e.remove(_),r.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,t.memory.geometries--}function c(p,_){return s[_.id]!==void 0||(_.addEventListener("dispose",o),s[_.id]=new WeakRef(_),a.register(_,_.id,_),t.memory.geometries++),_}function h(p){let _=p.attributes;for(let m in _)e.update(_[m],i.ARRAY_BUFFER)}function d(p){let _=p.index,m=p.attributes.position,g=0;if(m===void 0)return;let v=_!==null?_.count:m.count-1,T=m.count>=65535?_r:xr,S=new T(Math.ceil(v/3)*6,1),E=S.array;if(_!==null){let x=_.array;g=_.version;for(let w=0,N=0;w<v;w+=3){let R=x[w+0],C=x[w+1],F=x[w+2];E[N++]=R,E[N++]=C,E[N++]=C,E[N++]=F,E[N++]=F,E[N++]=R}}else{g=m.version;for(let x=0,w=0;x<v;x+=3){let N=x+0,R=x+1,C=x+2;E[w++]=N,E[w++]=R,E[w++]=R,E[w++]=C,E[w++]=C,E[w++]=N}}S.version=g;let y=r.get(p);y&&e.remove(y),r.set(p,S)}function u(p){let _=r.get(p);if(_){let m=p.index;m!==null&&_.version<m.version&&d(p)}else d(p);return r.get(p)}function f(){for(let p in s){let _=s[p].deref();_!==void 0&&l(_)}}return{get:c,update:h,getWireframeAttribute:u,dispose:f}}function Yv(i,e,t){let n;function s(d){n=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function l(d,u){i.drawElements(n,u,r,d*a),t.update(u,n,1)}function c(d,u,f){f!==0&&(i.drawElementsInstanced(n,u,r,d*a,f),t.update(u,n,f))}function h(d,u,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,u,0,r,d,0,f);let _=0;for(let m=0;m<f;m++)_+=u[m];t.update(_,n,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function Zv(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:We("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function Jv(i,e,t){let n=new WeakMap,s=new St;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=h!==void 0?h.length:0,u=n.get(o);if(u===void 0||u.count!==d){let N=function(){x.dispose(),n.delete(o),o.removeEventListener("dispose",N)};u!==void 0&&u.texture.dispose();let f=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,_=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],g=o.morphAttributes.normal||[],v=o.morphAttributes.color||[],T=0;f===!0&&(T=1),p===!0&&(T=2),_===!0&&(T=3);let S=o.attributes.position.count*T,E=1;S>e.maxTextureSize&&(E=Math.ceil(S/e.maxTextureSize),S=e.maxTextureSize);let y=new Float32Array(S*E*4*d),x=new fa(y,S,E,d);x.type=vn,x.needsUpdate=!0;let w=T*4;for(let R=0;R<d;R++){let C=m[R],F=g[R],P=v[R],k=S*E*4*R;for(let L=0;L<C.count;L++){let z=L*w;f===!0&&(s.fromBufferAttribute(C,L),y[k+z+0]=s.x,y[k+z+1]=s.y,y[k+z+2]=s.z,y[k+z+3]=0),p===!0&&(s.fromBufferAttribute(F,L),y[k+z+4]=s.x,y[k+z+5]=s.y,y[k+z+6]=s.z,y[k+z+7]=0),_===!0&&(s.fromBufferAttribute(P,L),y[k+z+8]=s.x,y[k+z+9]=s.y,y[k+z+10]=s.z,y[k+z+11]=P.itemSize===4?s.w:1)}}u={count:d,texture:x,size:new te(S,E)},n.set(o,u),o.addEventListener("dispose",N)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let f=0;for(let _=0;_<c.length;_++)f+=c[_];let p=o.morphTargetsRelative?1:1-f;l.getUniforms().setValue(i,"morphTargetBaseInfluence",p),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",u.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",u.size)}return{update:r}}function Kv(i,e,t,n,s){let r=new WeakMap;function a(c){let h=s.render.frame,d=c.geometry,u=e.get(c,d);if(r.get(u)!==h&&(e.update(u),r.set(u,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(t.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let f=c.skeleton;r.get(f)!==h&&(f.update(),r.set(f,h))}return u}function o(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:a,dispose:o}}var jv={[Ha]:"LINEAR_TONE_MAPPING",[Ga]:"REINHARD_TONE_MAPPING",[Va]:"CINEON_TONE_MAPPING",[Wa]:"ACES_FILMIC_TONE_MAPPING",[qa]:"AGX_TONE_MAPPING",[$a]:"NEUTRAL_TONE_MAPPING",[Xa]:"CUSTOM_TONE_MAPPING"};function Qv(i,e,t,n,s,r){let a=new Ot(e,t,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=null,h=new Nt;h.setAttribute("position",new ct([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new ct([0,2,0,0,2,0],2));let d=new Sr({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),u=new Ue(h,d),f=new Cs(-1,1,1,-1,0,1),p=null,_=null,m=!1,g,v=null,T=[],S=!1,E=performance.now();this.setSize=function(y,x){a.setSize(y,x),o!==null&&o.setSize(y,x),l!==null&&l.setSize(y,x);for(let w=0;w<T.length;w++){let N=T[w];N.setSize&&N.setSize(y,x)}},this.setEffects=function(y){T=y,S=T.length>0&&T[0].isRenderPass===!0;let x=a.width,w=a.height;T.length>0&&o===null&&(o=new Ot(x,w,{type:Yt,depthBuffer:!1,stencilBuffer:!1}),l=new Ot(x,w,{type:Yt,depthBuffer:!1,stencilBuffer:!1}));let N=s===!0&&T.some(R=>R.needsDepthTexture===!0);N!==(a.depthTexture!==null)&&(N===!0&&c===null&&(c=new Ai(x,w),r===!0&&(c.format=fi,c.type=Ds)),a.dispose(),a.depthTexture=N?c:null,a.resolveDepthBuffer=N,a.storeMultisampledDepthBuffer=N);for(let R=0;R<T.length;R++){let C=T[R];C.setSize&&C.setSize(x,w),N&&C.needsDepthTexture===!0&&C.setDepthTexture&&C.setDepthTexture(c)}},this.begin=function(y,x){if(m||y.toneMapping===di&&T.length===0)return!1;if(v=x,x!==null){let w=x.width,N=x.height;(a.width!==w||a.height!==N)&&this.setSize(w,N)}return S===!1&&y.setRenderTarget(a),g=y.toneMapping,y.toneMapping=di,!0},this.hasRenderPass=function(){return S},this.end=function(y){y.toneMapping=g,m=!0;let x=performance.now(),w=(x-E)/1e3;E=x;let N=a,R=o;for(let C=0;C<T.length;C++){let F=T[C];F.enabled!==!1&&(F.render(y,R,N,w),F.needsSwap!==!1&&(N=R,R=R===o?l:o))}if(p!==y.outputColorSpace||_!==y.toneMapping){p=y.outputColorSpace,_=y.toneMapping,d.defines={},lt.getTransfer(p)===_t&&(d.defines.SRGB_TRANSFER="");let C=jv[_];C&&(d.defines[C]=""),d.needsUpdate=!0}d.uniforms.tDiffuse.value=N.texture,y.setRenderTarget(v),y.render(u,f),v=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),h.dispose(),d.dispose()}}var qp=new xn,$p=new Ai(1,1),Yp=new _a(1),Zp=new fa,Jp=new Sl,Kp=new xa,Tp=[],Ep=[],Ap=new Float32Array(16),Rp=new Float32Array(9),Cp=new Float32Array(4);function Nr(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=Tp[s];if(r===void 0&&(r=new Float32Array(s),Tp[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function Zt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Jt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function Nc(i,e){let t=Ep[e];t===void 0&&(t=new Int32Array(e),Ep[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function ey(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function ty(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Zt(t,e))return;i.uniform2fv(this.addr,e),Jt(t,e)}}function ny(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Zt(t,e))return;i.uniform3fv(this.addr,e),Jt(t,e)}}function iy(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Zt(t,e))return;i.uniform4fv(this.addr,e),Jt(t,e)}}function sy(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Zt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Jt(t,e)}else{if(Zt(t,n))return;Cp.set(n),i.uniformMatrix2fv(this.addr,!1,Cp),Jt(t,n)}}function ry(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Zt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Jt(t,e)}else{if(Zt(t,n))return;Rp.set(n),i.uniformMatrix3fv(this.addr,!1,Rp),Jt(t,n)}}function ay(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Zt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Jt(t,e)}else{if(Zt(t,n))return;Ap.set(n),i.uniformMatrix4fv(this.addr,!1,Ap),Jt(t,n)}}function oy(i,e){let t=this.cache;e=Number(e),t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function ly(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Zt(t,e))return;i.uniform2iv(this.addr,e),Jt(t,e)}}function cy(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Zt(t,e))return;i.uniform3iv(this.addr,e),Jt(t,e)}}function hy(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Zt(t,e))return;i.uniform4iv(this.addr,e),Jt(t,e)}}function uy(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function dy(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Zt(t,e))return;i.uniform2uiv(this.addr,e),Jt(t,e)}}function fy(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Zt(t,e))return;i.uniform3uiv(this.addr,e),Jt(t,e)}}function py(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Zt(t,e))return;i.uniform4uiv(this.addr,e),Jt(t,e)}}function Uc(i){return i.version===0&&(i.compareFunction=Au,i.needsUpdate=!0),i}function my(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=Uc($p):r=qp,t.setTexture2D(e||r,s)}function gy(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Jp,s)}function xy(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=Uc(Yp):r=Kp,t.setTextureCube(e||r,s)}function _y(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||Zp,s)}function vy(i){switch(i){case 5126:return ey;case 35664:return ty;case 35665:return ny;case 35666:return iy;case 35674:return sy;case 35675:return ry;case 35676:return ay;case 5124:case 35670:return oy;case 35667:case 35671:return ly;case 35668:case 35672:return cy;case 35669:case 35673:return hy;case 5125:return uy;case 36294:return dy;case 36295:return fy;case 36296:return py;case 35678:case 36198:case 36298:case 36306:case 35682:return my;case 35679:case 36299:case 36307:return gy;case 35680:case 36300:case 36308:case 36293:return xy;case 36289:case 36303:case 36311:case 36292:return _y}}function yy(i,e){i.uniform1fv(this.addr,e)}function by(i,e){let t=Nr(e,this.size,2);i.uniform2fv(this.addr,t)}function My(i,e){let t=Nr(e,this.size,3);i.uniform3fv(this.addr,t)}function Sy(i,e){let t=Nr(e,this.size,4);i.uniform4fv(this.addr,t)}function wy(i,e){let t=Nr(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function Ty(i,e){let t=Nr(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function Ey(i,e){let t=Nr(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function Ay(i,e){i.uniform1iv(this.addr,e)}function Ry(i,e){i.uniform2iv(this.addr,e)}function Cy(i,e){i.uniform3iv(this.addr,e)}function Py(i,e){i.uniform4iv(this.addr,e)}function Iy(i,e){i.uniform1uiv(this.addr,e)}function Ly(i,e){i.uniform2uiv(this.addr,e)}function Dy(i,e){i.uniform3uiv(this.addr,e)}function Ny(i,e){i.uniform4uiv(this.addr,e)}function Uy(i,e,t){let n=this.cache,s=e.length,r=Nc(t,s);Zt(n,r)||(i.uniform1iv(this.addr,r),Jt(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=Uc($p):a=qp;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function Fy(i,e,t){let n=this.cache,s=e.length,r=Nc(t,s);Zt(n,r)||(i.uniform1iv(this.addr,r),Jt(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||Jp,r[a])}function Oy(i,e,t){let n=this.cache,s=e.length,r=Nc(t,s);Zt(n,r)||(i.uniform1iv(this.addr,r),Jt(n,r));let a;this.type===i.SAMPLER_CUBE_SHADOW?a=Uc(Yp):a=Kp;for(let o=0;o!==s;++o)t.setTextureCube(e[o]||a,r[o])}function By(i,e,t){let n=this.cache,s=e.length,r=Nc(t,s);Zt(n,r)||(i.uniform1iv(this.addr,r),Jt(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||Zp,r[a])}function ky(i){switch(i){case 5126:return yy;case 35664:return by;case 35665:return My;case 35666:return Sy;case 35674:return wy;case 35675:return Ty;case 35676:return Ey;case 5124:case 35670:return Ay;case 35667:case 35671:return Ry;case 35668:case 35672:return Cy;case 35669:case 35673:return Py;case 5125:return Iy;case 36294:return Ly;case 36295:return Dy;case 36296:return Ny;case 35678:case 36198:case 36298:case 36306:case 35682:return Uy;case 35679:case 36299:case 36307:return Fy;case 35680:case 36300:case 36308:case 36293:return Oy;case 36289:case 36303:case 36311:case 36292:return By}}var zu=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=vy(t.type)}},Hu=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=ky(t.type)}},Gu=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],n)}}},Ou=/(\w+)(\])?(\[|\.)?/g;function Pp(i,e){i.seq.push(e),i.map[e.id]=e}function zy(i,e,t){let n=i.name,s=n.length;for(Ou.lastIndex=0;;){let r=Ou.exec(n),a=Ou.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){Pp(t,c===void 0?new zu(o,i,e):new Hu(o,i,e));break}else{let d=t.map[o];d===void 0&&(d=new Gu(o),Pp(t,d)),t=d}}}var Ir=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=e.getActiveUniform(t,a),l=e.getUniformLocation(t,o.name);zy(o,l,this)}let s=[],r=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&n.push(a)}return n}};function Ip(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var Hy=37297,Gy=0;function Vy(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}var Lp=new Ze;function Wy(i){lt._getMatrix(Lp,lt.workingColorSpace,i);let e=`mat3( ${Lp.elements.map(t=>t.toFixed(4))} )`;switch(lt.getTransfer(i)){case ua:return[e,"LinearTransferOETF"];case _t:return[e,"sRGBTransferOETF"];default:return He("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function Dp(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+Vy(i.getShaderSource(e),o)}else return r}function Xy(i,e){let t=Wy(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var qy={[Ha]:"Linear",[Ga]:"Reinhard",[Va]:"Cineon",[Wa]:"ACESFilmic",[qa]:"AgX",[$a]:"Neutral",[Xa]:"Custom"};function $y(i,e){let t=qy[e];return t===void 0?(He("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Pc=new D;function Yy(){lt.getLuminanceCoefficients(Pc);let i=Pc.x.toFixed(4),e=Pc.y.toFixed(4),t=Pc.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Zy(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ro).join(`
`)}function Jy(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function Ky(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function ro(i){return i!==""}function Np(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function Up(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var jy=/^[ \t]*#include +<([\w\d./]+)>/gm;function Vu(i){return i.replace(jy,Qy)}function Qy(i,e){let t=nt[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return Vu(t)}var eb=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Fp(i){return i.replace(eb,tb)}function tb(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Op(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var nb={[Ps]:"SHADOWMAP_TYPE_PCF",[Rr]:"SHADOWMAP_TYPE_VSM"};function ib(i){return nb[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var sb={[ss]:"ENVMAP_MODE_REFRACTION"};function rb(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":sb[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var ab={[Wl]:"ENVMAP_BLENDING_MULTIPLY",[Jf]:"ENVMAP_BLENDING_MIX",[Kf]:"ENVMAP_BLENDING_ADD"};function ob(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":ab[i.combine]||"ENVMAP_BLENDING_NONE"}function lb(i,e,t,n){let s=i.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,l=ib(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=rb(t),d=ob(t),u=Zy(t),f=Jy(r),p=s.createProgram(),_,m,g=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(_=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(ro).join(`
`),_.length>0&&(_+=`
`),m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(ro).join(`
`),m.length>0&&(m+=`
`)):(_=[Op(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ro).join(`
`),m=[Op(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+d:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==di?"#define TONE_MAPPING":"",t.toneMapping!==di?nt.tonemapping_pars_fragment:"",t.toneMapping!==di?$y("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",nt.colorspace_pars_fragment,Xy("linearToOutputTexel",t.outputColorSpace),Yy(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(ro).join(`
`)),a=Vu(a),a=Np(a,t),a=Up(a,t),o=Vu(o),o=Np(o,t),o=Up(o,t),a=Fp(a),o=Fp(o),t.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,_=[u,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+_,m=["#define varying in",t.glslVersion===Ru?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Ru?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let v=g+_+a,T=g+m+o,S=Ip(s,s.VERTEX_SHADER,v),E=Ip(s,s.FRAGMENT_SHADER,T);s.attachShader(p,S),s.attachShader(p,E),t.index0AttributeName!==void 0?s.bindAttribLocation(p,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(p,0,"position"),s.linkProgram(p);function y(R){if(i.debug.checkShaderErrors){let C=s.getProgramInfoLog(p)||"",F=s.getShaderInfoLog(S)||"",P=s.getShaderInfoLog(E)||"",k=C.trim(),L=F.trim(),z=P.trim(),U=!0,X=!0;if(s.getProgramParameter(p,s.LINK_STATUS)===!1)if(U=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,p,S,E);else{let H=Dp(s,S,"vertex"),Y=Dp(s,E,"fragment");We("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(p,s.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+k+`
`+H+`
`+Y)}else k!==""?He("WebGLProgram: Program Info Log:",k):(L===""||z==="")&&(X=!1);X&&(R.diagnostics={runnable:U,programLog:k,vertexShader:{log:L,prefix:_},fragmentShader:{log:z,prefix:m}})}s.deleteShader(S),s.deleteShader(E),x=new Ir(s,p),w=Ky(s,p)}let x;this.getUniforms=function(){return x===void 0&&y(this),x};let w;this.getAttributes=function(){return w===void 0&&y(this),w};let N=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return N===!1&&(N=s.getProgramParameter(p,Hy)),N},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(p),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Gy++,this.cacheKey=e,this.usedTimes=1,this.program=p,this.vertexShader=S,this.fragmentShader=E,this}var cb=0,Wu=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Xu(e),t.set(e,n)),n}},Xu=class{constructor(e){this.id=cb++,this.code=e,this.usedTimes=0}};function hb(i){return i===rs||i===eo||i===to}function ub(i,e,t,n,s,r){let a=new mr,o=new Wu,l=new Set,c=[],h=new Map,d=n.logarithmicDepthBuffer,u={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(x){return l.add(x),x===0?"uv":`uv${x}`}function p(x,w,N,R,C,F){let P=R.fog,k=C.geometry,L=x.isMeshStandardMaterial||x.isMeshLambertMaterial||x.isMeshPhongMaterial?R.environment:null,z=x.isMeshStandardMaterial||x.isMeshLambertMaterial&&!x.envMap||x.isMeshPhongMaterial&&!x.envMap,U=e.get(x.envMap||L,z),X=u[x.type],H=n.precision;x.precision!==null&&(H=n.getMaxPrecision(x.precision),H!==x.precision&&He("WebGLProgram.getParameters:",x.precision,"not supported, using",H,"instead."));let Y=k.morphAttributes.position||k.morphAttributes.normal||k.morphAttributes.color,re=Y!==void 0?Y.length:0,Ee=0;k.morphAttributes.position!==void 0&&(Ee=1),k.morphAttributes.normal!==void 0&&(Ee=2),k.morphAttributes.color!==void 0&&(Ee=3);let qe,Z,ve,Re;if(X){let Me=Dn[X];qe=Me.vertexShader,Z=Me.fragmentShader}else{qe=x.vertexShader,Z=x.fragmentShader;let Me=o.getVertexShaderStage(x),tt=o.getFragmentShaderStage(x);o.update(x,Me,tt),ve=Me.id,Re=tt.id}let Be=i.getRenderTarget(),ye=i.state.buffers.depth.getReversed(),ke=C.isInstancedMesh===!0,At=C.isBatchedMesh===!0,Ge=!!x.map,it=!!x.matcap,pt=!!U,ee=pt&&U.isPMREMTexture===!0,ue=!!x.aoMap,le=!!x.lightMap,Ae=!!x.bumpMap&&x.wireframe===!1,xe=!!x.normalMap,Je=!!x.displacementMap,Fe=!!x.emissiveMap,rt=!!x.metalnessMap,ht=!!x.roughnessMap,xt=x.anisotropy>0,B=x.clearcoat>0,Bt=x.diffuseRoughness>0,at=x.dispersion>0,bt=x.retroreflectivity>0,ce=x.iridescence>0,Ut=x.sheen>0,Ve=x.transmission>0,Ye=xt&&!!x.anisotropyMap,A=B&&!!x.clearcoatMap,b=B&&!!x.clearcoatNormalMap,V=B&&!!x.clearcoatRoughnessMap,ne=Bt&&!!x.diffuseRoughnessMap,Q=ce&&!!x.iridescenceMap,he=ce&&!!x.iridescenceThicknessMap,pe=Ut&&!!x.sheenColorMap,K=Ut&&!!x.sheenRoughnessMap,j=!!x.specularMap,de=!!x.specularColorMap,Ce=!!x.specularIntensityMap,I=Ve&&!!x.transmissionMap,J=Ve&&!!x.thicknessMap,ie=!!x.gradientMap,ae=!!x.alphaMap,_e=x.alphaTest>0,be=!!x.alphaHash,Xe=!!x.extensions,se=di;x.toneMapped&&(Be===null||Be.isXRRenderTarget===!0)&&(se=i.toneMapping);let Qe=ee?U.isCompressedCubeTexture?U.image[0].mipmaps:U.mipmaps:null,Ne={shaderID:X,shaderType:x.type,shaderName:x.name,vertexShader:qe,fragmentShader:Z,defines:x.defines,customVertexShaderID:ve,customFragmentShaderID:Re,isRawShaderMaterial:x.isRawShaderMaterial===!0,glslVersion:x.glslVersion,precision:H,batching:At,batchingColor:At&&C._colorsTexture!==null,instancing:ke,instancingColor:ke&&C.instanceColor!==null,instancingMorph:ke&&C.morphTexture!==null,outputColorSpace:Be===null?i.outputColorSpace:Be.isXRRenderTarget===!0?Be.texture.colorSpace:lt.workingColorSpace,alphaToCoverage:!!x.alphaToCoverage,map:Ge,matcap:it,envMap:pt,envMapMode:pt&&U.mapping,envMapPMREM:ee,envMapMaxLod:ee?Qe.length-1:null,envMapSize:ee?Qe[0].width:null,aoMap:ue,lightMap:le,bumpMap:Ae,normalMap:xe,displacementMap:Je,emissiveMap:Fe,normalMapObjectSpace:xe&&x.normalMapType===ep,normalMapTangentSpace:xe&&x.normalMapType===no,packedNormalMap:xe&&x.normalMapType===no&&hb(x.normalMap.format),metalnessMap:rt,roughnessMap:ht,anisotropy:xt,anisotropyMap:Ye,clearcoat:B,clearcoatMap:A,clearcoatNormalMap:b,clearcoatRoughnessMap:V,diffuseRoughness:Bt,diffuseRoughnessMap:ne,dispersion:at,retroreflection:bt,iridescence:ce,iridescenceMap:Q,iridescenceThicknessMap:he,sheen:Ut,sheenColorMap:pe,sheenRoughnessMap:K,specularMap:j,specularColorMap:de,specularIntensityMap:Ce,transmission:Ve,transmissionMap:I,thicknessMap:J,gradientMap:ie,opaque:x.transparent===!1&&x.blending===Cr&&x.alphaToCoverage===!1,alphaMap:ae,alphaTest:_e,alphaHash:be,combine:x.combine,mapUv:Ge&&f(x.map.channel),aoMapUv:ue&&f(x.aoMap.channel),lightMapUv:le&&f(x.lightMap.channel),bumpMapUv:Ae&&f(x.bumpMap.channel),normalMapUv:xe&&f(x.normalMap.channel),displacementMapUv:Je&&f(x.displacementMap.channel),emissiveMapUv:Fe&&f(x.emissiveMap.channel),metalnessMapUv:rt&&f(x.metalnessMap.channel),roughnessMapUv:ht&&f(x.roughnessMap.channel),anisotropyMapUv:Ye&&f(x.anisotropyMap.channel),clearcoatMapUv:A&&f(x.clearcoatMap.channel),clearcoatNormalMapUv:b&&f(x.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:V&&f(x.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ne&&f(x.diffuseRoughnessMap.channel),iridescenceMapUv:Q&&f(x.iridescenceMap.channel),iridescenceThicknessMapUv:he&&f(x.iridescenceThicknessMap.channel),sheenColorMapUv:pe&&f(x.sheenColorMap.channel),sheenRoughnessMapUv:K&&f(x.sheenRoughnessMap.channel),specularMapUv:j&&f(x.specularMap.channel),specularColorMapUv:de&&f(x.specularColorMap.channel),specularIntensityMapUv:Ce&&f(x.specularIntensityMap.channel),transmissionMapUv:I&&f(x.transmissionMap.channel),thicknessMapUv:J&&f(x.thicknessMap.channel),alphaMapUv:ae&&f(x.alphaMap.channel),vertexTangents:!!k.attributes.tangent&&(xe||xt),vertexNormals:!!k.attributes.normal,vertexColors:x.vertexColors,vertexAlphas:x.vertexColors===!0&&!!k.attributes.color&&k.attributes.color.itemSize===4,pointsUvs:C.isPoints===!0&&!!k.attributes.uv&&(Ge||ae),fog:!!P,useFog:x.fog===!0,fogExp2:!!P&&P.isFogExp2,flatShading:x.wireframe===!1&&(x.flatShading===!0||k.attributes.normal===void 0&&xe===!1&&(x.isMeshLambertMaterial||x.isMeshPhongMaterial||x.isMeshStandardMaterial||x.isMeshPhysicalMaterial)),sizeAttenuation:x.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:ye,skinning:C.isSkinnedMesh===!0,hasPositionAttribute:k.attributes.position!==void 0,morphTargets:k.morphAttributes.position!==void 0,morphNormals:k.morphAttributes.normal!==void 0,morphColors:k.morphAttributes.color!==void 0,morphTargetsCount:re,morphTextureStride:Ee,numSunLights:w.sun.length,numDirLights:w.directional.length,numPointLights:w.point.length,numSpotLights:w.spot.length,numSpotLightMaps:w.spotLightMap.length,numRectAreaLights:w.rectArea.length,numHemiLights:w.hemi.length,numSunLightShadows:w.sunShadowMap.length,numDirLightShadows:w.directionalShadowMap.length,numPointLightShadows:w.pointShadowMap.length,numSpotLightShadows:w.spotShadowMap.length,numSpotLightShadowsWithMaps:w.numSpotLightShadowsWithMaps,numLightProbeGrids:F.filter(Me=>Me.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:x.dithering,shadowMapEnabled:i.shadowMap.enabled&&N.length>0,shadowMapType:i.shadowMap.type,toneMapping:se,decodeVideoTexture:Ge&&x.map.isVideoTexture===!0&&lt.getTransfer(x.map.colorSpace)===_t,decodeVideoTextureEmissive:Fe&&x.emissiveMap.isVideoTexture===!0&&lt.getTransfer(x.emissiveMap.colorSpace)===_t,premultipliedAlpha:x.premultipliedAlpha,doubleSided:x.side===_n,flipSided:x.side===Gt,useDepthPacking:x.depthPacking>=0,depthPacking:x.depthPacking||0,index0AttributeName:x.index0AttributeName,extensionClipCullDistance:Xe&&x.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Xe&&x.extensions.multiDraw===!0||At)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:x.customProgramCacheKey()};return Ne.vertexUv1s=l.has(1),Ne.vertexUv2s=l.has(2),Ne.vertexUv3s=l.has(3),l.clear(),Ne}function _(x){let w=[];if(x.shaderID?w.push(x.shaderID):(w.push(x.customVertexShaderID),w.push(x.customFragmentShaderID)),x.defines!==void 0)for(let N in x.defines)w.push(N),w.push(x.defines[N]);return x.isRawShaderMaterial===!1&&(m(w,x),g(w,x)),w.push(x.customProgramCacheKey),w.join()}function m(x,w){x.push(w.precision),x.push(w.outputColorSpace),x.push(w.envMapMode),x.push(w.envMapPMREM),x.push(w.envMapMaxLod),x.push(w.envMapSize),x.push(w.mapUv),x.push(w.alphaMapUv),x.push(w.lightMapUv),x.push(w.aoMapUv),x.push(w.bumpMapUv),x.push(w.normalMapUv),x.push(w.displacementMapUv),x.push(w.emissiveMapUv),x.push(w.metalnessMapUv),x.push(w.roughnessMapUv),x.push(w.anisotropyMapUv),x.push(w.clearcoatMapUv),x.push(w.clearcoatNormalMapUv),x.push(w.clearcoatRoughnessMapUv),x.push(w.diffuseRoughnessMapUv),x.push(w.iridescenceMapUv),x.push(w.iridescenceThicknessMapUv),x.push(w.sheenColorMapUv),x.push(w.sheenRoughnessMapUv),x.push(w.specularMapUv),x.push(w.specularColorMapUv),x.push(w.specularIntensityMapUv),x.push(w.transmissionMapUv),x.push(w.thicknessMapUv),x.push(w.combine),x.push(w.fogExp2),x.push(w.sizeAttenuation),x.push(w.morphTargetsCount),x.push(w.numSunLights),x.push(w.numDirLights),x.push(w.numPointLights),x.push(w.numSpotLights),x.push(w.numSpotLightMaps),x.push(w.numHemiLights),x.push(w.numRectAreaLights),x.push(w.numSunLightShadows),x.push(w.numDirLightShadows),x.push(w.numPointLightShadows),x.push(w.numSpotLightShadows),x.push(w.numSpotLightShadowsWithMaps),x.push(w.numLightProbeGrids),x.push(w.shadowMapType),x.push(w.toneMapping),x.push(w.numClippingPlanes),x.push(w.numClipIntersection),x.push(w.depthPacking)}function g(x,w){a.disableAll(),w.instancing&&a.enable(0),w.instancingColor&&a.enable(1),w.instancingMorph&&a.enable(2),w.matcap&&a.enable(3),w.envMap&&a.enable(4),w.normalMapObjectSpace&&a.enable(5),w.normalMapTangentSpace&&a.enable(6),w.clearcoat&&a.enable(7),w.iridescence&&a.enable(8),w.alphaTest&&a.enable(9),w.vertexColors&&a.enable(10),w.vertexAlphas&&a.enable(11),w.vertexUv1s&&a.enable(12),w.vertexUv2s&&a.enable(13),w.vertexUv3s&&a.enable(14),w.vertexTangents&&a.enable(15),w.anisotropy&&a.enable(16),w.alphaHash&&a.enable(17),w.batching&&a.enable(18),w.dispersion&&a.enable(19),w.retroreflection&&a.enable(24),w.diffuseRoughness&&a.enable(25),w.batchingColor&&a.enable(20),w.gradientMap&&a.enable(21),w.packedNormalMap&&a.enable(22),w.vertexNormals&&a.enable(23),x.push(a.mask),a.disableAll(),w.fog&&a.enable(0),w.useFog&&a.enable(1),w.flatShading&&a.enable(2),w.logarithmicDepthBuffer&&a.enable(3),w.reversedDepthBuffer&&a.enable(4),w.skinning&&a.enable(5),w.morphTargets&&a.enable(6),w.morphNormals&&a.enable(7),w.morphColors&&a.enable(8),w.premultipliedAlpha&&a.enable(9),w.shadowMapEnabled&&a.enable(10),w.doubleSided&&a.enable(11),w.flipSided&&a.enable(12),w.useDepthPacking&&a.enable(13),w.dithering&&a.enable(14),w.transmission&&a.enable(15),w.sheen&&a.enable(16),w.opaque&&a.enable(17),w.pointsUvs&&a.enable(18),w.decodeVideoTexture&&a.enable(19),w.decodeVideoTextureEmissive&&a.enable(20),w.alphaToCoverage&&a.enable(21),w.numLightProbeGrids>0&&a.enable(22),w.hasPositionAttribute&&a.enable(23),x.push(a.mask)}function v(x){let w=u[x.type],N;if(w){let R=Dn[w];N=Di.clone(R.uniforms)}else N=x.uniforms;return N}function T(x,w){let N=h.get(w);return N!==void 0?++N.usedTimes:(N=new lb(i,w,x,s),c.push(N),h.set(w,N)),N}function S(x){if(--x.usedTimes===0){let w=c.indexOf(x);c[w]=c[c.length-1],c.pop(),h.delete(x.cacheKey),x.destroy()}}function E(x){o.remove(x)}function y(){o.dispose()}return{getParameters:p,getProgramCacheKey:_,getUniforms:v,acquireProgram:T,releaseProgram:S,releaseShaderCache:E,programs:c,dispose:y}}function db(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function fb(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function Bp(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function kp(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(u){let f=0;return u.isInstancedMesh&&(f+=2),u.isSkinnedMesh&&(f+=1),f}function o(u,f,p,_,m,g){let v=i[e];return v===void 0?(v={id:u.id,object:u,geometry:f,material:p,materialVariant:a(u),groupOrder:_,renderOrder:u.renderOrder,z:m,group:g},i[e]=v):(v.id=u.id,v.object=u,v.geometry=f,v.material=p,v.materialVariant=a(u),v.groupOrder=_,v.renderOrder=u.renderOrder,v.z=m,v.group=g),e++,v}function l(u,f,p,_,m,g,v){v.reversedDepth===!0&&(m=-m);let T=o(u,f,p,_,m,g);p.transmission>0?n.push(T):p.transparent===!0?s.push(T):t.push(T)}function c(u,f,p,_,m,g){let v=o(u,f,p,_,m,g);p.transmission>0?n.unshift(v):p.transparent===!0?s.unshift(v):t.unshift(v)}function h(u,f){t.length>1&&t.sort(u||fb),n.length>1&&n.sort(f||Bp),s.length>1&&s.sort(f||Bp)}function d(){for(let u=e,f=i.length;u<f;u++){let p=i[u];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:l,unshift:c,finish:d,sort:h}}function pb(){let i=new WeakMap;function e(n,s){let r=i.get(n),a;return r===void 0?(a=new kp,i.set(n,[a])):s>=r.length?(a=new kp,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function mb(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new D,color:new Se};break;case"SpotLight":t={position:new D,direction:new D,color:new Se,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new D,color:new Se,distance:0,decay:0};break;case"HemisphereLight":t={direction:new D,skyColor:new Se,groundColor:new Se};break;case"RectAreaLight":t={color:new Se,position:new D,halfWidth:new D,halfHeight:new D};break}return i[e.id]=t,t}}}function gb(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new te};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new te};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new te,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var xb=0;function _b(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function vb(i){let e=new mb,t=gb(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new D,r=new mt,a=new mt;function o(c){let h=0,d=0,u=0,f=0,p=0,_=0,m=0,g=0,v=0,T=0,S=0,E=0,y=0,x=0,w=0,N=0;c.sort(_b);for(let C=0,F=c.length;C<F;C++){let P=c[C],k=P.color,L=P.intensity,z=P.distance,U=null;if(P.shadow&&P.shadow.map&&(P.shadow.map.texture.format===rs?U=P.shadow.map.texture:U=P.shadow.map.depthTexture||P.shadow.map.texture),P.isAmbientLight)h+=k.r*L,d+=k.g*L,u+=k.b*L;else if(P.isSunLight){let X=e.get(P);if(X.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let H=P.shadow,Y=t.get(P);Y.shadowIntensity=H.intensity,Y.shadowBias=H.bias,Y.shadowNormalBias=H.normalBias,Y.shadowRadius=H.radius,Y.shadowMapSize.copy(H.mapSize).multiply(H.getFrameExtents()),n.sunShadow[p]=Y,n.sunShadowMap[p]=U;let re=H.getViewportCount();for(let Ee=0;Ee<re;Ee++)n.sunShadowMatrix[_+Ee]=H.getMatrix(Ee),n.sunShadowCascade[_+Ee]=H._cascadeData[Ee];_+=re,p++}n.sun[f]=X,f++}else if(P.isDirectionalLight){let X=e.get(P);if(X.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let H=P.shadow,Y=t.get(P);Y.shadowIntensity=H.intensity,Y.shadowBias=H.bias,Y.shadowNormalBias=H.normalBias,Y.shadowRadius=H.radius,Y.shadowMapSize=H.mapSize,n.directionalShadow[m]=Y,n.directionalShadowMap[m]=U,n.directionalShadowMatrix[m]=P.shadow.matrix,E++}n.directional[m]=X,m++}else if(P.isSpotLight){let X=e.get(P);X.position.setFromMatrixPosition(P.matrixWorld),X.color.copy(k).multiplyScalar(L),X.distance=z,X.coneCos=Math.cos(P.angle),X.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),X.decay=P.decay,n.spot[v]=X;let H=P.shadow;if(P.map&&(n.spotLightMap[w]=P.map,w++,H.updateMatrices(P),P.castShadow&&N++),n.spotLightMatrix[v]=H.matrix,P.castShadow){let Y=t.get(P);Y.shadowIntensity=H.intensity,Y.shadowBias=H.bias,Y.shadowNormalBias=H.normalBias,Y.shadowRadius=H.radius,Y.shadowMapSize=H.mapSize,n.spotShadow[v]=Y,n.spotShadowMap[v]=U,x++}v++}else if(P.isRectAreaLight){let X=e.get(P);X.color.copy(k).multiplyScalar(L),X.halfWidth.set(P.width*.5,0,0),X.halfHeight.set(0,P.height*.5,0),n.rectArea[T]=X,T++}else if(P.isPointLight){let X=e.get(P);if(X.color.copy(P.color).multiplyScalar(P.intensity),X.distance=P.distance,X.decay=P.decay,P.castShadow){let H=P.shadow,Y=t.get(P);Y.shadowIntensity=H.intensity,Y.shadowBias=H.bias,Y.shadowNormalBias=H.normalBias,Y.shadowRadius=H.radius,Y.shadowMapSize=H.mapSize,Y.shadowCameraNear=H.camera.near,Y.shadowCameraFar=H.camera.far,n.pointShadow[g]=Y,n.pointShadowMap[g]=U,n.pointShadowMatrix[g]=P.shadow.matrix,y++}n.point[g]=X,g++}else if(P.isHemisphereLight){let X=e.get(P);X.skyColor.copy(P.color).multiplyScalar(L),X.groundColor.copy(P.groundColor).multiplyScalar(L),n.hemi[S]=X,S++}}T>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=we.LTC_FLOAT_1,n.rectAreaLTC2=we.LTC_FLOAT_2):(n.rectAreaLTC1=we.LTC_HALF_1,n.rectAreaLTC2=we.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=d,n.ambient[2]=u;let R=n.hash;(R.sunLength!==f||R.directionalLength!==m||R.pointLength!==g||R.spotLength!==v||R.rectAreaLength!==T||R.hemiLength!==S||R.numSunShadows!==p||R.numDirectionalShadows!==E||R.numPointShadows!==y||R.numSpotShadows!==x||R.numSpotMaps!==w)&&(n.sun.length=f,n.directional.length=m,n.spot.length=v,n.rectArea.length=T,n.point.length=g,n.hemi.length=S,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=_,n.sunShadowCascade.length=_,n.directionalShadow.length=E,n.directionalShadowMap.length=E,n.directionalShadowMatrix.length=E,n.pointShadow.length=y,n.pointShadowMap.length=y,n.pointShadowMatrix.length=y,n.spotShadow.length=x,n.spotShadowMap.length=x,n.spotLightMatrix.length=x+w-N,n.spotLightMap.length=w,n.numSpotLightShadowsWithMaps=N,R.sunLength=f,R.directionalLength=m,R.pointLength=g,R.spotLength=v,R.rectAreaLength=T,R.hemiLength=S,R.numSunShadows=p,R.numDirectionalShadows=E,R.numPointShadows=y,R.numSpotShadows=x,R.numSpotMaps=w,n.version=xb++)}function l(c,h){let d=0,u=0,f=0,p=0,_=0,m=0,g=h.matrixWorldInverse;for(let v=0,T=c.length;v<T;v++){let S=c[v];if(S.isSunLight){let E=n.sun[d];E.direction.setFromMatrixPosition(S.matrixWorld),E.direction.transformDirection(g),d++}else if(S.isDirectionalLight){let E=n.directional[u];E.direction.setFromMatrixPosition(S.matrixWorld),s.setFromMatrixPosition(S.target.matrixWorld),E.direction.sub(s),E.direction.transformDirection(g),u++}else if(S.isSpotLight){let E=n.spot[p];E.position.setFromMatrixPosition(S.matrixWorld),E.position.applyMatrix4(g),E.direction.setFromMatrixPosition(S.matrixWorld),s.setFromMatrixPosition(S.target.matrixWorld),E.direction.sub(s),E.direction.transformDirection(g),p++}else if(S.isRectAreaLight){let E=n.rectArea[_];E.position.setFromMatrixPosition(S.matrixWorld),E.position.applyMatrix4(g),a.identity(),r.copy(S.matrixWorld),r.premultiply(g),a.extractRotation(r),E.halfWidth.set(S.width*.5,0,0),E.halfHeight.set(0,S.height*.5,0),E.halfWidth.applyMatrix4(a),E.halfHeight.applyMatrix4(a),_++}else if(S.isPointLight){let E=n.point[f];E.position.setFromMatrixPosition(S.matrixWorld),E.position.applyMatrix4(g),f++}else if(S.isHemisphereLight){let E=n.hemi[m];E.direction.setFromMatrixPosition(S.matrixWorld),E.direction.transformDirection(g),m++}}}return{setup:o,setupView:l,state:n}}function zp(i){let e=new vb(i),t=[],n=[],s=[];function r(d){h.camera=d,t.length=0,n.length=0,s.length=0}function a(d){d.isLightProbeGrid?s.push(d):t.push(d)}function o(d){n.push(d)}function l(){e.setup(t),s.sort((d,u)=>d.priority-u.priority||d.id-u.id)}function c(d){e.setupView(t,d)}let h={lightsArray:t,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function yb(i){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new zp(i),e.set(s,[o])):r>=a.length?(o=new zp(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}var bb=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Mb=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Sb=[new D(1,0,0),new D(-1,0,0),new D(0,1,0),new D(0,-1,0),new D(0,0,1),new D(0,0,-1)],wb=[new D(0,-1,0),new D(0,-1,0),new D(0,0,1),new D(0,0,-1),new D(0,-1,0),new D(0,-1,0)],Hp=new mt,so=new D,Bu=new D;function Tb(i,e,t){let n=new ji,s=new te,r=new te,a=new St,o=new Ll,l=new Dl,c={},h=t.maxTextureSize,d={[is]:Gt,[Gt]:is,[_n]:_n},u=new Ht({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new te},radius:{value:4}},vertexShader:bb,fragmentShader:Mb}),f=u.clone();f.defines.HORIZONTAL_PASS=1;let p=new Nt;p.setAttribute("position",new jt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let _=new Ue(p,u),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Ps;let g=this.type;this.render=function(y,x,w){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||y.length===0)return;this.type===If&&(He("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Ps);let N=i.getRenderTarget(),R=i.getActiveCubeFace(),C=i.getActiveMipmapLevel(),F=i.state;F.setBlending(Pi),F.buffers.depth.getReversed()===!0?F.buffers.color.setClear(0,0,0,0):F.buffers.color.setClear(1,1,1,1),F.buffers.depth.setTest(!0),F.setScissorTest(!1);let P=g!==this.type;P&&x.traverse(function(k){k.material&&(Array.isArray(k.material)?k.material.forEach(L=>L.needsUpdate=!0):k.material.needsUpdate=!0)});for(let k=0,L=y.length;k<L;k++){let z=y[k],U=z.shadow;if(U===void 0){He("WebGLShadowMap:",z,"has no shadow.");continue}if(U.autoUpdate===!1&&U.needsUpdate===!1)continue;s.copy(U.mapSize);let X=U.getFrameExtents();s.multiply(X),r.copy(U.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/X.x),s.x=r.x*X.x,U.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/X.y),s.y=r.y*X.y,U.mapSize.y=r.y));let H=i.state.buffers.depth.getReversed();if(U.camera._reversedDepth=H,U.map===null||P===!0){if(U.map!==null&&(U.map.depthTexture!==null&&(U.map.depthTexture.dispose(),U.map.depthTexture=null),U.map.dispose()),this.type===Rr){if(z.isPointLight){He("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}U.map=new Ot(s.x,s.y,{format:rs,type:Yt,minFilter:gn,magFilter:gn,generateMipmaps:!1}),U.map.texture.name=z.name+".shadowMap",U.map.depthTexture=new Ai(s.x,s.y,vn),U.map.depthTexture.name=z.name+".shadowMapDepth",U.map.depthTexture.format=ci,U.map.depthTexture.compareFunction=null,U.map.depthTexture.minFilter=Dt,U.map.depthTexture.magFilter=Dt}else z.isPointLight?(U.map=new ao(s.x),U.map.depthTexture=new _a(s.x,jn)):(U.map=new Ot(s.x,s.y),U.map.depthTexture=new Ai(s.x,s.y,jn)),U.map.depthTexture.name=z.name+".shadowMap",U.map.depthTexture.format=ci,this.type===Ps?(U.map.depthTexture.compareFunction=H?Eu:Tu,U.map.depthTexture.minFilter=gn,U.map.depthTexture.magFilter=gn):(U.map.depthTexture.compareFunction=null,U.map.depthTexture.minFilter=Dt,U.map.depthTexture.magFilter=Dt);U.camera.updateProjectionMatrix()}U.map.isWebGLCubeRenderTarget!==!0&&(U.map.width!==s.x||U.map.height!==s.y)&&U.map.setSize(s.x,s.y);let Y=U.map.isWebGLCubeRenderTarget?6:U.getViewportCount();z.isPointLight!==!0&&U.updateMatrices(z,w);let re=(U.camera.layers.mask&4294967294)!==0?U.camera.layers:w.layers;for(let Ee=0;Ee<Y;Ee++){let qe=U.getCamera(Ee);if(z.isPointLight){let Z=U.camera,ve=U.matrix,Re=z.distance||Z.far;Re!==Z.far&&(Z.far=Re,Z.updateProjectionMatrix()),so.setFromMatrixPosition(z.matrixWorld),Z.position.copy(so),Bu.copy(Z.position),Bu.add(Sb[Ee]),Z.up.copy(wb[Ee]),Z.lookAt(Bu),Z.updateMatrixWorld(),ve.makeTranslation(-so.x,-so.y,-so.z),Hp.multiplyMatrices(Z.projectionMatrix,Z.matrixWorldInverse),U._frustum.setFromProjectionMatrix(Hp,Z.coordinateSystem,Z.reversedDepth)}if(U.map.isWebGLCubeRenderTarget)i.setRenderTarget(U.map,Ee),i.clear();else{Ee===0&&(i.setRenderTarget(U.map),i.clear());let Z=U.getViewport(Ee);a.set(r.x*Z.x,r.y*Z.y,r.x*Z.z,r.y*Z.w),F.viewport(a)}n=U.getFrustum(Ee),S(x,w,qe,z,re,this.type)}U.isPointLightShadow!==!0&&this.type===Rr&&v(U,w),U.needsUpdate=!1}g=this.type,m.needsUpdate=!1,i.setRenderTarget(N,R,C)};function v(y,x){let w=e.update(_);u.defines.VSM_SAMPLES!==y.blurSamples&&(u.defines.VSM_SAMPLES=y.blurSamples,f.defines.VSM_SAMPLES=y.blurSamples,u.needsUpdate=!0,f.needsUpdate=!0),y.mapPass===null?y.mapPass=new Ot(s.x,s.y,{format:rs,type:Yt}):(y.mapPass.width!==y.map.width||y.mapPass.height!==y.map.height)&&y.mapPass.setSize(y.map.width,y.map.height),u.uniforms.shadow_pass.value=y.map.depthTexture,u.uniforms.resolution.value.set(y.map.width,y.map.height),u.uniforms.radius.value=y.radius,i.setRenderTarget(y.mapPass),i.clear(),i.renderBufferDirect(x,null,w,u,_,null),f.uniforms.shadow_pass.value=y.mapPass.texture,f.uniforms.resolution.value.set(y.map.width,y.map.height),f.uniforms.radius.value=y.radius,i.setRenderTarget(y.map),i.clear(),i.renderBufferDirect(x,null,w,f,_,null)}function T(y,x,w,N){let R=null,C=w.isPointLight===!0?y.customDistanceMaterial:y.customDepthMaterial;if(C!==void 0)R=C;else if(R=w.isPointLight===!0?l:o,i.localClippingEnabled&&x.clipShadows===!0&&Array.isArray(x.clippingPlanes)&&x.clippingPlanes.length!==0||x.displacementMap&&x.displacementScale!==0||x.alphaMap&&x.alphaTest>0||x.map&&x.alphaTest>0||x.alphaToCoverage===!0){let F=R.uuid,P=x.uuid,k=c[F];k===void 0&&(k={},c[F]=k);let L=k[P];L===void 0&&(L=R.clone(),k[P]=L,x.addEventListener("dispose",E)),R=L}if(R.visible=x.visible,R.wireframe=x.wireframe,N===Rr?R.side=x.shadowSide!==null?x.shadowSide:x.side:R.side=x.shadowSide!==null?x.shadowSide:d[x.side],R.alphaMap=x.alphaMap,R.alphaTest=x.alphaToCoverage===!0?.5:x.alphaTest,R.map=x.map,R.clipShadows=x.clipShadows,R.clippingPlanes=x.clippingPlanes,R.clipIntersection=x.clipIntersection,R.displacementMap=x.displacementMap,R.displacementScale=x.displacementScale,R.displacementBias=x.displacementBias,R.wireframeLinewidth=x.wireframeLinewidth,R.linewidth=x.linewidth,w.isPointLight===!0&&R.isMeshDistanceMaterial===!0){let F=i.properties.get(R);F.light=w}return R}function S(y,x,w,N,R,C){if(y.visible===!1)return;if(y.layers.test(R)&&(y.isMesh||y.isLine||y.isPoints)&&(y.castShadow||y.receiveShadow&&C===Rr)&&(!y.frustumCulled||y.intersectsFrustum(n))){y.modelViewMatrix.multiplyMatrices(w.matrixWorldInverse,y.matrixWorld);let k=e.update(y),L=y.material;if(Array.isArray(L)){let z=k.groups;for(let U=0,X=z.length;U<X;U++){let H=z[U],Y=L[H.materialIndex];if(Y&&Y.visible){let re=T(y,Y,N,C);y.onBeforeShadow(i,y,x,w,k,re,H),i.renderBufferDirect(w,null,k,re,y,H),y.onAfterShadow(i,y,x,w,k,re,H)}}}else if(L.visible){let z=T(y,L,N,C);y.onBeforeShadow(i,y,x,w,k,z,null),i.renderBufferDirect(w,null,k,z,y,null),y.onAfterShadow(i,y,x,w,k,z,null)}}let P=y.children;for(let k=0,L=P.length;k<L;k++)S(P[k],x,w,N,R,C)}function E(y){y.target.removeEventListener("dispose",E);for(let w in c){let N=c[w],R=y.target.uuid;R in N&&(N[R].dispose(),delete N[R])}}}function Eb(i,e){function t(){let I=!1,J=new St,ie=null,ae=new St(0,0,0,0);return{setMask:function(_e){ie!==_e&&!I&&(i.colorMask(_e,_e,_e,_e),ie=_e)},setLocked:function(_e){I=_e},setClear:function(_e,be,Xe,se,Qe){Qe===!0&&(_e*=se,be*=se,Xe*=se),J.set(_e,be,Xe,se),ae.equals(J)===!1&&(i.clearColor(_e,be,Xe,se),ae.copy(J))},reset:function(){I=!1,ie=null,ae.set(-1,0,0,0)}}}function n(){let I=!1,J=!1,ie=null,ae=null,_e=null;return{setReversed:function(be){if(J!==be){let Xe=e.get("EXT_clip_control");be?Xe.clipControlEXT(Xe.LOWER_LEFT_EXT,Xe.ZERO_TO_ONE_EXT):Xe.clipControlEXT(Xe.LOWER_LEFT_EXT,Xe.NEGATIVE_ONE_TO_ONE_EXT),J=be;let se=_e;_e=null,this.setClear(se)}},getReversed:function(){return J},setTest:function(be){be?ye(i.DEPTH_TEST):ke(i.DEPTH_TEST)},setMask:function(be){ie!==be&&!I&&(i.depthMask(be),ie=be)},setFunc:function(be){if(J&&(be=up[be]),ae!==be){switch(be){case ul:i.depthFunc(i.NEVER);break;case dl:i.depthFunc(i.ALWAYS);break;case fl:i.depthFunc(i.LESS);break;case hr:i.depthFunc(i.LEQUAL);break;case pl:i.depthFunc(i.EQUAL);break;case ml:i.depthFunc(i.GEQUAL);break;case gl:i.depthFunc(i.GREATER);break;case xl:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}ae=be}},setLocked:function(be){I=be},setClear:function(be){_e!==be&&(_e=be,J&&(be=1-be),i.clearDepth(be))},reset:function(){I=!1,ie=null,ae=null,_e=null,J=!1}}}function s(){let I=!1,J=null,ie=null,ae=null,_e=null,be=null,Xe=null,se=null,Qe=null;return{setTest:function(Ne){I||(Ne?ye(i.STENCIL_TEST):ke(i.STENCIL_TEST))},setMask:function(Ne){J!==Ne&&!I&&(i.stencilMask(Ne),J=Ne)},setFunc:function(Ne,Me,tt){(ie!==Ne||ae!==Me||_e!==tt)&&(i.stencilFunc(Ne,Me,tt),ie=Ne,ae=Me,_e=tt)},setOp:function(Ne,Me,tt){(be!==Ne||Xe!==Me||se!==tt)&&(i.stencilOp(Ne,Me,tt),be=Ne,Xe=Me,se=tt)},setLocked:function(Ne){I=Ne},setClear:function(Ne){Qe!==Ne&&(i.clearStencil(Ne),Qe=Ne)},reset:function(){I=!1,J=null,ie=null,ae=null,_e=null,be=null,Xe=null,se=null,Qe=null}}}let r=new t,a=new n,o=new s,l={},c=new WeakMap,h={},d={},u={},f=new WeakMap,p=[],_=null,m=!1,g=null,v=null,T=null,S=null,E=null,y=null,x=null,w=new Se(0,0,0),N=0,R=!1,C=null,F=null,P=null,k=null,L=null,z=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),U=!1,X=0,H=i.getParameter(i.VERSION);H.indexOf("WebGL")!==-1?(X=parseFloat(/^WebGL (\d)/.exec(H)[1]),U=X>=1):H.indexOf("OpenGL ES")!==-1&&(X=parseFloat(/^OpenGL ES (\d)/.exec(H)[1]),U=X>=2);let Y=null,re={},Ee=i.getParameter(i.SCISSOR_BOX),qe=i.getParameter(i.VIEWPORT),Z=new St().fromArray(Ee),ve=new St().fromArray(qe);function Re(I,J,ie,ae){let _e=new Uint8Array(4),be=i.createTexture();i.bindTexture(I,be),i.texParameteri(I,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(I,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Xe=0;Xe<ie;Xe++)I===i.TEXTURE_3D||I===i.TEXTURE_2D_ARRAY?i.texImage3D(J,0,i.RGBA,1,1,ae,0,i.RGBA,i.UNSIGNED_BYTE,_e):i.texImage2D(J+Xe,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,_e);return be}let Be={};Be[i.TEXTURE_2D]=Re(i.TEXTURE_2D,i.TEXTURE_2D,1),Be[i.TEXTURE_CUBE_MAP]=Re(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Be[i.TEXTURE_2D_ARRAY]=Re(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Be[i.TEXTURE_3D]=Re(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),ye(i.DEPTH_TEST),a.setFunc(hr),xe(!1),Je(du),ye(i.CULL_FACE),le(Pi);function ye(I){h[I]!==!0&&(i.enable(I),h[I]=!0)}function ke(I){h[I]!==!1&&(i.disable(I),h[I]=!1)}function At(I,J){return I===i.FRAMEBUFFER?u[i.DRAW_FRAMEBUFFER]===J&&u[i.READ_FRAMEBUFFER]===J?!1:(i.bindFramebuffer(i.FRAMEBUFFER,J),u[i.DRAW_FRAMEBUFFER]=J,u[i.READ_FRAMEBUFFER]=J,!0):u[I]===J?!1:(i.bindFramebuffer(I,J),u[I]=J,!0)}function Ge(I){return I===i.FRAMEBUFFER&&(I=i.DRAW_FRAMEBUFFER),u[I]||null}function it(I,J){let ie=p,ae=!1;if(I){ie=f.get(J),ie===void 0&&(ie=[],f.set(J,ie));let _e=I.textures;if(ie.length!==_e.length||ie[0]!==i.COLOR_ATTACHMENT0){for(let be=0,Xe=_e.length;be<Xe;be++)ie[be]=i.COLOR_ATTACHMENT0+be;ie.length=_e.length,ae=!0}}else ie[0]!==i.BACK&&(ie[0]=i.BACK,ae=!0);ae&&i.drawBuffers(ie)}function pt(I){return _!==I?(i.useProgram(I),_=I,!0):!1}let ee={[Is]:i.FUNC_ADD,[Df]:i.FUNC_SUBTRACT,[Nf]:i.FUNC_REVERSE_SUBTRACT};ee[Uf]=i.MIN,ee[Ff]=i.MAX;let ue={[Of]:i.ZERO,[Bf]:i.ONE,[kf]:i.SRC_COLOR,[mu]:i.SRC_ALPHA,[Xf]:i.SRC_ALPHA_SATURATE,[Vf]:i.DST_COLOR,[Hf]:i.DST_ALPHA,[zf]:i.ONE_MINUS_SRC_COLOR,[gu]:i.ONE_MINUS_SRC_ALPHA,[Wf]:i.ONE_MINUS_DST_COLOR,[Gf]:i.ONE_MINUS_DST_ALPHA,[qf]:i.CONSTANT_COLOR,[$f]:i.ONE_MINUS_CONSTANT_COLOR,[Yf]:i.CONSTANT_ALPHA,[Zf]:i.ONE_MINUS_CONSTANT_ALPHA};function le(I,J,ie,ae,_e,be,Xe,se,Qe,Ne){if(I===Pi){m===!0&&(ke(i.BLEND),m=!1);return}if(m===!1&&(ye(i.BLEND),m=!0),I!==Lf){if(I!==g||Ne!==R){if((v!==Is||E!==Is)&&(i.blendEquation(i.FUNC_ADD),v=Is,E=Is),Ne)switch(I){case Cr:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case za:i.blendFunc(i.ONE,i.ONE);break;case fu:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case pu:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:We("WebGLState: Invalid blending: ",I);break}else switch(I){case Cr:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case za:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case fu:We("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case pu:We("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:We("WebGLState: Invalid blending: ",I);break}T=null,S=null,y=null,x=null,w.set(0,0,0),N=0,g=I,R=Ne}return}_e=_e||J,be=be||ie,Xe=Xe||ae,(J!==v||_e!==E)&&(i.blendEquationSeparate(ee[J],ee[_e]),v=J,E=_e),(ie!==T||ae!==S||be!==y||Xe!==x)&&(i.blendFuncSeparate(ue[ie],ue[ae],ue[be],ue[Xe]),T=ie,S=ae,y=be,x=Xe),(se.equals(w)===!1||Qe!==N)&&(i.blendColor(se.r,se.g,se.b,Qe),w.copy(se),N=Qe),g=I,R=!1}function Ae(I,J){I.side===_n?ke(i.CULL_FACE):ye(i.CULL_FACE);let ie=I.side===Gt;J&&(ie=!ie),xe(ie),I.blending===Cr&&I.transparent===!1?le(Pi):le(I.blending,I.blendEquation,I.blendSrc,I.blendDst,I.blendEquationAlpha,I.blendSrcAlpha,I.blendDstAlpha,I.blendColor,I.blendAlpha,I.premultipliedAlpha),a.setFunc(I.depthFunc),a.setTest(I.depthTest),a.setMask(I.depthWrite),r.setMask(I.colorWrite);let ae=I.stencilWrite;o.setTest(ae),ae&&(o.setMask(I.stencilWriteMask),o.setFunc(I.stencilFunc,I.stencilRef,I.stencilFuncMask),o.setOp(I.stencilFail,I.stencilZFail,I.stencilZPass)),rt(I.polygonOffset,I.polygonOffsetFactor,I.polygonOffsetUnits),I.alphaToCoverage===!0?ye(i.SAMPLE_ALPHA_TO_COVERAGE):ke(i.SAMPLE_ALPHA_TO_COVERAGE)}function xe(I){C!==I&&(I?i.frontFace(i.CW):i.frontFace(i.CCW),C=I)}function Je(I){I!==Cf?(ye(i.CULL_FACE),I!==F&&(I===du?i.cullFace(i.BACK):I===Pf?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):ke(i.CULL_FACE),F=I}function Fe(I){I!==P&&(U&&i.lineWidth(I),P=I)}function rt(I,J,ie){I?(ye(i.POLYGON_OFFSET_FILL),(k!==J||L!==ie)&&(k=J,L=ie,a.getReversed()&&(J=-J,ie=-ie),i.polygonOffset(J,ie))):ke(i.POLYGON_OFFSET_FILL)}function ht(I){I?ye(i.SCISSOR_TEST):ke(i.SCISSOR_TEST)}function xt(I){I===void 0&&(I=i.TEXTURE0+z-1),Y!==I&&(i.activeTexture(I),Y=I)}function B(I,J,ie){ie===void 0&&(Y===null?ie=i.TEXTURE0+z-1:ie=Y);let ae=re[ie];ae===void 0&&(ae={type:void 0,texture:void 0},re[ie]=ae),(ae.type!==I||ae.texture!==J)&&(Y!==ie&&(i.activeTexture(ie),Y=ie),i.bindTexture(I,J||Be[I]),ae.type=I,ae.texture=J)}function Bt(){let I=re[Y];I!==void 0&&I.type!==void 0&&(i.bindTexture(I.type,null),I.type=void 0,I.texture=void 0)}function at(){try{i.compressedTexImage2D(...arguments)}catch(I){We("WebGLState:",I)}}function bt(){try{i.compressedTexImage3D(...arguments)}catch(I){We("WebGLState:",I)}}function ce(){try{i.texSubImage2D(...arguments)}catch(I){We("WebGLState:",I)}}function Ut(){try{i.texSubImage3D(...arguments)}catch(I){We("WebGLState:",I)}}function Ve(){try{i.compressedTexSubImage2D(...arguments)}catch(I){We("WebGLState:",I)}}function Ye(){try{i.compressedTexSubImage3D(...arguments)}catch(I){We("WebGLState:",I)}}function A(){try{i.texStorage2D(...arguments)}catch(I){We("WebGLState:",I)}}function b(){try{i.texStorage3D(...arguments)}catch(I){We("WebGLState:",I)}}function V(){try{i.texImage2D(...arguments)}catch(I){We("WebGLState:",I)}}function ne(){try{i.texImage3D(...arguments)}catch(I){We("WebGLState:",I)}}function Q(I){return d[I]!==void 0?d[I]:i.getParameter(I)}function he(I,J){d[I]!==J&&(i.pixelStorei(I,J),d[I]=J)}function pe(I){Z.equals(I)===!1&&(i.scissor(I.x,I.y,I.z,I.w),Z.copy(I))}function K(I){ve.equals(I)===!1&&(i.viewport(I.x,I.y,I.z,I.w),ve.copy(I))}function j(I,J){let ie=c.get(J);ie===void 0&&(ie=new WeakMap,c.set(J,ie));let ae=ie.get(I);ae===void 0&&(ae=i.getUniformBlockIndex(J,I.name),i.uniformBlockBinding(J,ae,ae),ie.set(I,ae))}function de(I,J,ie){let _e=c.get(J).get(I);l[_e]!==ie&&(i.bindBufferBase(i.UNIFORM_BUFFER,_e,ie),l[_e]=ie)}function Ce(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},d={},Y=null,re={},u={},l={},f=new WeakMap,p=[],_=null,m=!1,g=null,v=null,T=null,S=null,E=null,y=null,x=null,w=new Se(0,0,0),N=0,R=!1,C=null,F=null,P=null,k=null,L=null,Z.set(0,0,i.canvas.width,i.canvas.height),ve.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:ye,disable:ke,bindFramebuffer:At,getBoundFramebuffer:Ge,drawBuffers:it,useProgram:pt,setBlending:le,setMaterial:Ae,setFlipSided:xe,setCullFace:Je,setLineWidth:Fe,setPolygonOffset:rt,setScissorTest:ht,activeTexture:xt,bindTexture:B,unbindTexture:Bt,compressedTexImage2D:at,compressedTexImage3D:bt,texImage2D:V,texImage3D:ne,pixelStorei:he,getParameter:Q,updateUBOMapping:j,uniformBlockBinding:de,texStorage2D:A,texStorage3D:b,texSubImage2D:ce,texSubImage3D:Ut,compressedTexSubImage2D:Ve,compressedTexSubImage3D:Ye,scissor:pe,viewport:K,reset:Ce}}function Ab(i,e,t,n,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new te,h=new WeakMap,d=new Set,u,f=new WeakMap,p=new Set,_=new FinalizationRegistry(A=>p.delete(A)),m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(A,b){return m?new OffscreenCanvas(A,b):da("canvas")}function v(A,b,V){let ne=1,Q=Ye(A);if((Q.width>V||Q.height>V)&&(ne=V/Math.max(Q.width,Q.height)),ne<1)if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof VideoFrame<"u"&&A instanceof VideoFrame){let he=Math.floor(ne*Q.width),pe=Math.floor(ne*Q.height);u===void 0&&(u=g(he,pe));let K=b?g(he,pe):u;return K.width=he,K.height=pe,K.getContext("2d").drawImage(A,0,0,he,pe),He("WebGLRenderer: Texture has been resized from ("+Q.width+"x"+Q.height+") to ("+he+"x"+pe+")."),K}else return"data"in A&&He("WebGLRenderer: Image in DataTexture is too big ("+Q.width+"x"+Q.height+")."),A;return A}function T(A){return A.type===vn&&(e.has("OES_texture_float_linear")===!1||e.has("EXT_color_buffer_float")===!1)?!1:A.generateMipmaps}function S(A){i.generateMipmap(A)}function E(A){return A.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:A.isWebGL3DRenderTarget?i.TEXTURE_3D:A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function y(A,b,V,ne,Q,he=!1){if(A!==null){if(i[A]!==void 0)return i[A];He("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let pe;ne&&(pe=e.get("EXT_texture_norm16"),pe||He("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let K=b;if(b===i.RED&&(V===i.FLOAT&&(K=i.R32F),V===i.HALF_FLOAT&&(K=i.R16F),V===i.UNSIGNED_BYTE&&(K=i.R8),V===i.UNSIGNED_SHORT&&pe&&(K=pe.R16_EXT),V===i.SHORT&&pe&&(K=pe.R16_SNORM_EXT)),b===i.RED_INTEGER&&(V===i.UNSIGNED_BYTE&&(K=i.R8UI),V===i.UNSIGNED_SHORT&&(K=i.R16UI),V===i.UNSIGNED_INT&&(K=i.R32UI),V===i.BYTE&&(K=i.R8I),V===i.SHORT&&(K=i.R16I),V===i.INT&&(K=i.R32I)),b===i.RG&&(V===i.FLOAT&&(K=i.RG32F),V===i.HALF_FLOAT&&(K=i.RG16F),V===i.UNSIGNED_BYTE&&(K=i.RG8),V===i.UNSIGNED_SHORT&&pe&&(K=pe.RG16_EXT),V===i.SHORT&&pe&&(K=pe.RG16_SNORM_EXT)),b===i.RG_INTEGER&&(V===i.UNSIGNED_BYTE&&(K=i.RG8UI),V===i.UNSIGNED_SHORT&&(K=i.RG16UI),V===i.UNSIGNED_INT&&(K=i.RG32UI),V===i.BYTE&&(K=i.RG8I),V===i.SHORT&&(K=i.RG16I),V===i.INT&&(K=i.RG32I)),b===i.RGB_INTEGER&&(V===i.UNSIGNED_BYTE&&(K=i.RGB8UI),V===i.UNSIGNED_SHORT&&(K=i.RGB16UI),V===i.UNSIGNED_INT&&(K=i.RGB32UI),V===i.BYTE&&(K=i.RGB8I),V===i.SHORT&&(K=i.RGB16I),V===i.INT&&(K=i.RGB32I)),b===i.RGBA_INTEGER&&(V===i.UNSIGNED_BYTE&&(K=i.RGBA8UI),V===i.UNSIGNED_SHORT&&(K=i.RGBA16UI),V===i.UNSIGNED_INT&&(K=i.RGBA32UI),V===i.BYTE&&(K=i.RGBA8I),V===i.SHORT&&(K=i.RGBA16I),V===i.INT&&(K=i.RGBA32I)),b===i.RGB&&(V===i.UNSIGNED_SHORT&&pe&&(K=pe.RGB16_EXT),V===i.SHORT&&pe&&(K=pe.RGB16_SNORM_EXT),V===i.UNSIGNED_INT_5_9_9_9_REV&&(K=i.RGB9_E5),V===i.UNSIGNED_INT_10F_11F_11F_REV&&(K=i.R11F_G11F_B10F)),b===i.RGBA){let j=he?ua:lt.getTransfer(Q);V===i.FLOAT&&(K=i.RGBA32F),V===i.HALF_FLOAT&&(K=i.RGBA16F),V===i.UNSIGNED_BYTE&&(K=j===_t?i.SRGB8_ALPHA8:i.RGBA8),V===i.UNSIGNED_SHORT&&pe&&(K=pe.RGBA16_EXT),V===i.SHORT&&pe&&(K=pe.RGBA16_SNORM_EXT),V===i.UNSIGNED_SHORT_4_4_4_4&&(K=i.RGBA4),V===i.UNSIGNED_SHORT_5_5_5_1&&(K=i.RGB5_A1)}return(K===i.R16F||K===i.R32F||K===i.RG16F||K===i.RG32F||K===i.RGBA16F||K===i.RGBA32F)&&e.get("EXT_color_buffer_float"),K}function x(A,b){let V;return A?b===null||b===jn||b===Ds?V=i.DEPTH24_STENCIL8:b===vn?V=i.DEPTH32F_STENCIL8:b===Pr&&(V=i.DEPTH24_STENCIL8,He("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):b===null||b===jn||b===Ds?V=i.DEPTH_COMPONENT24:b===vn?V=i.DEPTH_COMPONENT32F:b===Pr&&(V=i.DEPTH_COMPONENT16),V}function w(A,b){return T(A)===!0||A.isFramebufferTexture&&A.minFilter!==Dt&&A.minFilter!==gn?Math.log2(Math.max(b.width,b.height))+1:A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?b.mipmaps.length:1}function N(A){let b=new WeakRef(A);n.get(A).__ref=b,p.add(b),_.register(A,b,b)}function R(A){let b=n.get(A).__ref;b!==void 0&&(p.delete(b),_.unregister(b))}function C(A){P(A.target)}function F(A){k(A.target)}function P(A){A.removeEventListener("dispose",C),R(A),z(A),A.isVideoTexture&&h.delete(A),A.isHTMLTexture&&d.delete(A)}function k(A){A.removeEventListener("dispose",F),R(A),X(A)}function L(){for(let A of p){let b=A.deref();b!==void 0&&(b.isRenderTarget===!0?k(b):P(b))}p.clear(),d.clear()}function z(A){let b=n.get(A);if(b.__webglInit===void 0)return;let V=A.source,ne=f.get(V);if(ne){let Q=ne[b.__cacheKey];Q.usedTimes--,Q.usedTimes===0&&U(A),Object.keys(ne).length===0&&f.delete(V)}n.remove(A)}function U(A){let b=n.get(A);i.deleteTexture(b.__webglTexture);let V=A.source,ne=f.get(V);delete ne[b.__cacheKey],a.memory.textures--}function X(A){let b=n.get(A);b.__depthDisposeCallback&&b.__depthDisposeCallback();let V=A.depthTexture;if(V&&V.renderTarget===A&&P(V),A.isWebGLCubeRenderTarget)for(let Q=0;Q<6;Q++){if(Array.isArray(b.__webglFramebuffer[Q]))for(let he=0;he<b.__webglFramebuffer[Q].length;he++)i.deleteFramebuffer(b.__webglFramebuffer[Q][he]);else i.deleteFramebuffer(b.__webglFramebuffer[Q]);b.__webglDepthbuffer&&i.deleteRenderbuffer(b.__webglDepthbuffer[Q])}else{if(Array.isArray(b.__webglFramebuffer))for(let Q=0;Q<b.__webglFramebuffer.length;Q++)i.deleteFramebuffer(b.__webglFramebuffer[Q]);else i.deleteFramebuffer(b.__webglFramebuffer);if(b.__webglDepthbuffer&&i.deleteRenderbuffer(b.__webglDepthbuffer),b.__webglMultisampledFramebuffer&&i.deleteFramebuffer(b.__webglMultisampledFramebuffer),b.__webglColorRenderbuffer)for(let Q=0;Q<b.__webglColorRenderbuffer.length;Q++)b.__webglColorRenderbuffer[Q]&&i.deleteRenderbuffer(b.__webglColorRenderbuffer[Q]);b.__webglDepthRenderbuffer&&i.deleteRenderbuffer(b.__webglDepthRenderbuffer)}let ne=A.textures;for(let Q=0,he=ne.length;Q<he;Q++){let pe=n.get(ne[Q]);pe.__webglTexture&&(i.deleteTexture(pe.__webglTexture),a.memory.textures--),n.remove(ne[Q])}n.remove(A)}let H=0;function Y(){H=0}function re(){return H}function Ee(A){H=A}function qe(){let A=H;return A>=s.maxTextures&&He("WebGLTextures: Trying to use "+(A+1)+" texture units while this GPU supports only "+s.maxTextures),H+=1,A}function Z(A){let b=[];return b.push(A.wrapS),b.push(A.wrapT),b.push(A.wrapR||0),b.push(A.magFilter),b.push(A.minFilter),b.push(A.anisotropy),b.push(A.internalFormat),b.push(A.format),b.push(A.type),b.push(A.generateMipmaps),b.push(A.mipmapsAutoUpdate),b.push(A.premultiplyAlpha),b.push(A.flipY),b.push(A.unpackAlignment),b.push(A.colorSpace),b.join()}function ve(A,b){let V=n.get(A);if(A.isVideoTexture&&Ut(A),A.isRenderTargetTexture===!1&&A.isExternalTexture!==!0&&A.version>0&&V.__version!==A.version){let ne=A.image;if(ne===null)He("WebGLRenderer: Texture marked for update but no image data found.");else if(ne.complete===!1)He("WebGLRenderer: Texture marked for update but image is incomplete");else{le(V,A,b);return}}else A.isExternalTexture&&(V.__webglTexture=A.sourceTexture?A.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,V.__webglTexture,i.TEXTURE0+b)}function Re(A,b){let V=n.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&V.__version!==A.version){le(V,A,b);return}else A.isExternalTexture&&(V.__webglTexture=A.sourceTexture?A.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,V.__webglTexture,i.TEXTURE0+b)}function Be(A,b){let V=n.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&V.__version!==A.version){le(V,A,b);return}t.bindTexture(i.TEXTURE_3D,V.__webglTexture,i.TEXTURE0+b)}function ye(A,b){let V=n.get(A);if(A.version>0&&V.__version!==A.version){Ae(V,A,b);return}t.bindTexture(i.TEXTURE_CUBE_MAP,V.__webglTexture,i.TEXTURE0+b)}let ke={[_l]:i.REPEAT,[oi]:i.CLAMP_TO_EDGE,[vl]:i.MIRRORED_REPEAT},At={[Dt]:i.NEAREST,[Xl]:i.NEAREST_MIPMAP_NEAREST,[_u]:i.NEAREST_MIPMAP_LINEAR,[gn]:i.LINEAR,[jf]:i.LINEAR_MIPMAP_NEAREST,[Ls]:i.LINEAR_MIPMAP_LINEAR},Ge={[np]:i.NEVER,[Au]:i.ALWAYS,[ip]:i.LESS,[Tu]:i.LEQUAL,[sp]:i.EQUAL,[Eu]:i.GEQUAL,[rp]:i.GREATER,[ap]:i.NOTEQUAL};function it(A,b){let V=b.magFilter,ne=b.minFilter;if(b.type===vn&&b.format!==ci&&b.format!==fi&&e.has("OES_texture_float_linear")===!1&&((V!==Dt||ne!==Dt&&ne!==Xl)&&li("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),V=Dt,ne=ne!==Dt&&ne!==gn&&b.mipmaps.length>0?Xl:Dt),i.texParameteri(A,i.TEXTURE_WRAP_S,ke[b.wrapS]),i.texParameteri(A,i.TEXTURE_WRAP_T,ke[b.wrapT]),(A===i.TEXTURE_3D||A===i.TEXTURE_2D_ARRAY)&&i.texParameteri(A,i.TEXTURE_WRAP_R,ke[b.wrapR]),i.texParameteri(A,i.TEXTURE_MAG_FILTER,At[V]),i.texParameteri(A,i.TEXTURE_MIN_FILTER,At[ne]),b.compareFunction&&(i.texParameteri(A,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(A,i.TEXTURE_COMPARE_FUNC,Ge[b.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(b.magFilter===Dt||b.minFilter!==_u&&b.minFilter!==Ls||b.type===vn&&e.has("OES_texture_float_linear")===!1)return;if(b.anisotropy>1||n.get(b).__currentAnisotropy){let Q=e.get("EXT_texture_filter_anisotropic");i.texParameterf(A,Q.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(b.anisotropy,s.getMaxAnisotropy())),n.get(b).__currentAnisotropy=b.anisotropy}}}function pt(A,b){let V=!1;A.__webglInit===void 0&&(A.__webglInit=!0,b.addEventListener("dispose",C),N(b));let ne=b.source,Q=f.get(ne);Q===void 0&&(Q={},f.set(ne,Q));let he=Z(b);if(he!==A.__cacheKey){Q[he]===void 0&&(Q[he]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,V=!0),Q[he].usedTimes++;let pe=Q[A.__cacheKey];pe!==void 0&&(Q[A.__cacheKey].usedTimes--,pe.usedTimes===0&&U(b)),A.__cacheKey=he,A.__webglTexture=Q[he].texture}return V}function ee(A,b,V){return Math.floor(Math.floor(A/V)/b)}function ue(A,b,V,ne){let he=A.updateRanges;if(he.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,b.width,b.height,V,ne,b.data);else{he.sort((Ce,I)=>Ce.start-I.start);let pe=0;for(let Ce=1;Ce<he.length;Ce++){let I=he[pe],J=he[Ce],ie=I.start+I.count,ae=ee(J.start,b.width,4),_e=ee(I.start,b.width,4);J.start<=ie+1&&ae===_e&&ee(J.start+J.count-1,b.width,4)===ae?I.count=Math.max(I.count,J.start+J.count-I.start):(++pe,he[pe]=J)}he.length=pe+1;let K=t.getParameter(i.UNPACK_ROW_LENGTH),j=t.getParameter(i.UNPACK_SKIP_PIXELS),de=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,b.width);for(let Ce=0,I=he.length;Ce<I;Ce++){let J=he[Ce],ie=Math.floor(J.start/4),ae=Math.ceil(J.count/4),_e=ie%b.width,be=Math.floor(ie/b.width),Xe=ae,se=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,_e),t.pixelStorei(i.UNPACK_SKIP_ROWS,be),t.texSubImage2D(i.TEXTURE_2D,0,_e,be,Xe,se,V,ne,b.data)}A.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,K),t.pixelStorei(i.UNPACK_SKIP_PIXELS,j),t.pixelStorei(i.UNPACK_SKIP_ROWS,de)}}function le(A,b,V){let ne=i.TEXTURE_2D;(b.isDataArrayTexture||b.isCompressedArrayTexture)&&(ne=i.TEXTURE_2D_ARRAY),b.isData3DTexture&&(ne=i.TEXTURE_3D);let Q=pt(A,b),he=b.source;t.bindTexture(ne,A.__webglTexture,i.TEXTURE0+V);let pe=n.get(he);if(he.version!==pe.__version||Q===!0){if(t.activeTexture(i.TEXTURE0+V),(typeof ImageBitmap<"u"&&b.image instanceof ImageBitmap)===!1){let se=lt.getPrimaries(lt.workingColorSpace),Qe=b.colorSpace===Li?null:lt.getPrimaries(b.colorSpace),Ne=b.colorSpace===Li||se===Qe?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,b.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ne)}t.pixelStorei(i.UNPACK_ALIGNMENT,b.unpackAlignment);let j=v(b.image,!1,s.maxTextureSize);j=Ve(b,j);let de=r.convert(b.format,b.colorSpace),Ce=r.convert(b.type),I=y(b.internalFormat,de,Ce,b.normalized,b.colorSpace,b.isVideoTexture);it(ne,b);let J,ie=b.mipmaps,ae=b.isVideoTexture!==!0,_e=pe.__version===void 0||Q===!0,be=he.dataReady,Xe=w(b,j);if(b.isDepthTexture)I=x(b.format===fi,b.type),_e&&(ae?t.texStorage2D(i.TEXTURE_2D,1,I,j.width,j.height):t.texImage2D(i.TEXTURE_2D,0,I,j.width,j.height,0,de,Ce,null));else if(b.isDataTexture)if(ie.length>0){ae&&_e&&t.texStorage2D(i.TEXTURE_2D,Xe,I,ie[0].width,ie[0].height);for(let se=0,Qe=ie.length;se<Qe;se++)J=ie[se],ae?be&&t.texSubImage2D(i.TEXTURE_2D,se,0,0,J.width,J.height,de,Ce,J.data):t.texImage2D(i.TEXTURE_2D,se,I,J.width,J.height,0,de,Ce,J.data);b.generateMipmaps=!1}else ae?(_e&&t.texStorage2D(i.TEXTURE_2D,Xe,I,j.width,j.height),be&&ue(b,j,de,Ce)):t.texImage2D(i.TEXTURE_2D,0,I,j.width,j.height,0,de,Ce,j.data);else if(b.isCompressedTexture)if(b.isCompressedArrayTexture){ae&&_e&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Xe,I,ie[0].width,ie[0].height,j.depth);for(let se=0,Qe=ie.length;se<Qe;se++)if(J=ie[se],b.format!==Qn)if(de!==null)if(ae){if(be)if(b.layerUpdates.size>0){let Ne=Fu(J.width,J.height,b.format,b.type);for(let Me of b.layerUpdates){let tt=J.data.subarray(Me*Ne/J.data.BYTES_PER_ELEMENT,(Me+1)*Ne/J.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,se,0,0,Me,J.width,J.height,1,de,tt)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,se,0,0,0,J.width,J.height,j.depth,de,J.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,se,I,J.width,J.height,j.depth,0,J.data,0,0);else He("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ae?be&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,se,0,0,0,J.width,J.height,j.depth,de,Ce,J.data):t.texImage3D(i.TEXTURE_2D_ARRAY,se,I,J.width,J.height,j.depth,0,de,Ce,J.data);b.layerUpdates.size>0&&b.clearLayerUpdates()}else{ae&&_e&&t.texStorage2D(i.TEXTURE_2D,Xe,I,ie[0].width,ie[0].height);for(let se=0,Qe=ie.length;se<Qe;se++)J=ie[se],b.format!==Qn?de!==null?ae?be&&t.compressedTexSubImage2D(i.TEXTURE_2D,se,0,0,J.width,J.height,de,J.data):t.compressedTexImage2D(i.TEXTURE_2D,se,I,J.width,J.height,0,J.data):He("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ae?be&&t.texSubImage2D(i.TEXTURE_2D,se,0,0,J.width,J.height,de,Ce,J.data):t.texImage2D(i.TEXTURE_2D,se,I,J.width,J.height,0,de,Ce,J.data)}else if(b.isDataArrayTexture)if(ae){if(_e&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Xe,I,j.width,j.height,j.depth),be)if(b.layerUpdates.size>0){let se=Fu(j.width,j.height,b.format,b.type);for(let Qe of b.layerUpdates){let Ne=j.data.subarray(Qe*se/j.data.BYTES_PER_ELEMENT,(Qe+1)*se/j.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Qe,j.width,j.height,1,de,Ce,Ne)}b.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,j.width,j.height,j.depth,de,Ce,j.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,I,j.width,j.height,j.depth,0,de,Ce,j.data);else if(b.isData3DTexture)ae?(_e&&t.texStorage3D(i.TEXTURE_3D,Xe,I,j.width,j.height,j.depth),be&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,j.width,j.height,j.depth,de,Ce,j.data)):t.texImage3D(i.TEXTURE_3D,0,I,j.width,j.height,j.depth,0,de,Ce,j.data);else if(b.isFramebufferTexture){if(_e)if(ae)t.texStorage2D(i.TEXTURE_2D,Xe,I,j.width,j.height);else{let se=j.width,Qe=j.height;for(let Ne=0;Ne<Xe;Ne++)t.texImage2D(i.TEXTURE_2D,Ne,I,se,Qe,0,de,Ce,null),se>>=1,Qe>>=1}}else if(b.isHTMLTexture){if(typeof i.texElementSubImage2D=="function"){let se=i.canvas;if(se.getAttribute("content")!=="drawable"&&se.setAttribute("content","drawable"),j.hasAttribute("drawable")||j.setAttribute("drawable",""),j.parentNode!==se){se.appendChild(j),d.add(b),se.onpaint=tt=>{let kt=tt.changedElements;for(let qn of d)kt.includes(qn.image)&&(qn.needsUpdate=!0)},se.requestPaint();return}let Qe;try{Qe=se.getElementImageDefaultSize(j)}catch(tt){if(tt.name!=="InvalidStateError")throw tt;se.requestPaint();return}let Ne=Math.ceil(Qe.width),Me=Math.ceil(Qe.height);if(Ne===0||Me===0)return;(_e||A.__width!==Ne||A.__height!==Me)&&(t.texImage2D(i.TEXTURE_2D,0,i.RGBA8,Ne,Me,0,i.RGBA,i.UNSIGNED_BYTE,null),A.__width=Ne,A.__height=Me),i.texElementSubImage2D(i.TEXTURE_2D,0,0,0,j,{width:Ne,height:Me}),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(ie.length>0){if(ae&&_e){let se=Ye(ie[0]);t.texStorage2D(i.TEXTURE_2D,Xe,I,se.width,se.height)}for(let se=0,Qe=ie.length;se<Qe;se++)J=ie[se],ae?be&&t.texSubImage2D(i.TEXTURE_2D,se,0,0,de,Ce,J):t.texImage2D(i.TEXTURE_2D,se,I,de,Ce,J);b.generateMipmaps=!1}else if(ae){if(_e){let se=Ye(j);t.texStorage2D(i.TEXTURE_2D,Xe,I,se.width,se.height)}be&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,de,Ce,j)}else t.texImage2D(i.TEXTURE_2D,0,I,de,Ce,j);T(b)&&b.mipmapsAutoUpdate===!0&&S(ne),pe.__version=he.version,b.onUpdate&&b.onUpdate(b)}A.__version=b.version}function Ae(A,b,V){if(b.image.length!==6)return;let ne=pt(A,b),Q=b.source;t.bindTexture(i.TEXTURE_CUBE_MAP,A.__webglTexture,i.TEXTURE0+V);let he=n.get(Q);if(Q.version!==he.__version||ne===!0){t.activeTexture(i.TEXTURE0+V);let pe=lt.getPrimaries(lt.workingColorSpace),K=b.colorSpace===Li?null:lt.getPrimaries(b.colorSpace),j=b.colorSpace===Li||pe===K?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,b.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,b.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,j);let de=b.isCompressedTexture||b.image[0].isCompressedTexture,Ce=b.image[0]&&b.image[0].isDataTexture,I=[];for(let Me=0;Me<6;Me++)!de&&!Ce?I[Me]=v(b.image[Me],!0,s.maxCubemapSize):I[Me]=Ce?b.image[Me].image:b.image[Me],I[Me]=Ve(b,I[Me]);let J=I[0],ie=r.convert(b.format,b.colorSpace),ae=r.convert(b.type),_e=y(b.internalFormat,ie,ae,b.normalized,b.colorSpace),be=b.isVideoTexture!==!0,Xe=he.__version===void 0||ne===!0,se=Q.dataReady,Qe=w(b,J);it(i.TEXTURE_CUBE_MAP,b);let Ne;if(b.isDepthTexture){if(_e=x(b.format===fi,b.type),Xe)if(be)t.texStorage2D(i.TEXTURE_CUBE_MAP,1,_e,J.width,J.height);else for(let Me=0;Me<6;Me++)t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Me,0,_e,J.width,J.height,0,ie,ae,null)}else if(de){be&&Xe&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Qe,_e,J.width,J.height);for(let Me=0;Me<6;Me++){Ne=I[Me].mipmaps;for(let tt=0;tt<Ne.length;tt++){let kt=Ne[tt];b.format!==Qn?ie!==null?be?se&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Me,tt,0,0,kt.width,kt.height,ie,kt.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Me,tt,_e,kt.width,kt.height,0,kt.data):He("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):be?se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Me,tt,0,0,kt.width,kt.height,ie,ae,kt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Me,tt,_e,kt.width,kt.height,0,ie,ae,kt.data)}}}else{if(Ne=b.mipmaps,be&&Xe){Ne.length>0&&Qe++;let Me=Ye(I[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Qe,_e,Me.width,Me.height)}for(let Me=0;Me<6;Me++)if(Ce){be?se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Me,0,0,0,I[Me].width,I[Me].height,ie,ae,I[Me].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Me,0,_e,I[Me].width,I[Me].height,0,ie,ae,I[Me].data);for(let tt=0;tt<Ne.length;tt++){let qn=Ne[tt].image[Me].image;be?se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Me,tt+1,0,0,qn.width,qn.height,ie,ae,qn.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Me,tt+1,_e,qn.width,qn.height,0,ie,ae,qn.data)}}else{be?se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Me,0,0,0,ie,ae,I[Me]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Me,0,_e,ie,ae,I[Me]);for(let tt=0;tt<Ne.length;tt++){let kt=Ne[tt];be?se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Me,tt+1,0,0,ie,ae,kt.image[Me]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Me,tt+1,_e,ie,ae,kt.image[Me])}}}T(b)&&b.mipmapsAutoUpdate===!0&&S(i.TEXTURE_CUBE_MAP),he.__version=Q.version,b.onUpdate&&b.onUpdate(b)}A.__version=b.version}function xe(A,b,V,ne,Q,he){let pe=r.convert(V.format,V.colorSpace),K=r.convert(V.type),j=y(V.internalFormat,pe,K,V.normalized,V.colorSpace),de=n.get(b),Ce=n.get(V);if(Ce.__renderTarget=b,!de.__hasExternalTextures){let I=Math.max(1,b.width>>he),J=Math.max(1,b.height>>he);Q===i.TEXTURE_3D||Q===i.TEXTURE_2D_ARRAY?t.texImage3D(Q,he,j,I,J,b.depth,0,pe,K,null):t.texImage2D(Q,he,j,I,J,0,pe,K,null)}t.bindFramebuffer(i.FRAMEBUFFER,A),ce(b)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ne,Q,Ce.__webglTexture,0,bt(b)):(Q===i.TEXTURE_2D||Q>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&Q<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,ne,Q,Ce.__webglTexture,he),t.bindFramebuffer(i.FRAMEBUFFER,null)}function Je(A,b,V){if(i.bindRenderbuffer(i.RENDERBUFFER,A),b.depthBuffer){let ne=b.depthTexture,Q=ne&&ne.isDepthTexture?ne.type:null,he=x(b.stencilBuffer,Q),pe=b.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;ce(b)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,bt(b),he,b.width,b.height):V?i.renderbufferStorageMultisample(i.RENDERBUFFER,bt(b),he,b.width,b.height):i.renderbufferStorage(i.RENDERBUFFER,he,b.width,b.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,pe,i.RENDERBUFFER,A)}else{let ne=b.textures;for(let Q=0;Q<ne.length;Q++){let he=ne[Q],pe=r.convert(he.format,he.colorSpace),K=r.convert(he.type),j=y(he.internalFormat,pe,K,he.normalized,he.colorSpace);ce(b)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,bt(b),j,b.width,b.height):V?i.renderbufferStorageMultisample(i.RENDERBUFFER,bt(b),j,b.width,b.height):i.renderbufferStorage(i.RENDERBUFFER,j,b.width,b.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Fe(A,b,V){let ne=b.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,A),!(b.depthTexture&&b.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let Q=n.get(b.depthTexture);Q.__renderTarget=b;let he=ne?b.depthTexture.image[0]:b.depthTexture.image;(!Q.__webglTexture||he.width!==b.width||he.height!==b.height)&&(he.width=b.width,he.height=b.height,b.depthTexture.needsUpdate=!0),ne?ye(b.depthTexture,0):ve(b.depthTexture,0);let pe=Q.__webglTexture,K=bt(b),j=ne?i.TEXTURE_CUBE_MAP_POSITIVE_X+V:i.TEXTURE_2D,de=b.depthTexture.format===fi?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(b.depthTexture.format===ci)ce(b)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,de,j,pe,0,K):i.framebufferTexture2D(i.FRAMEBUFFER,de,j,pe,0);else if(b.depthTexture.format===fi)ce(b)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,de,j,pe,0,K):i.framebufferTexture2D(i.FRAMEBUFFER,de,j,pe,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function rt(A){let b=n.get(A),V=A.isWebGLCubeRenderTarget===!0;if(b.__boundDepthTexture!==A.depthTexture){let ne=A.depthTexture;if(b.__depthDisposeCallback&&b.__depthDisposeCallback(),ne){let Q=()=>{delete b.__boundDepthTexture,delete b.__depthDisposeCallback,ne.removeEventListener("dispose",Q)};ne.addEventListener("dispose",Q),b.__depthDisposeCallback=Q}b.__boundDepthTexture=ne}if(A.depthTexture&&!b.__autoAllocateDepthBuffer)if(V)for(let ne=0;ne<6;ne++)Fe(b.__webglFramebuffer[ne],A,ne);else A.texture.mipmaps.length>0?Fe(b.__webglFramebuffer[0],A,0):Fe(b.__webglFramebuffer,A,0);else if(V){b.__webglDepthbuffer=[];for(let ne=0;ne<6;ne++)if(t.bindFramebuffer(i.FRAMEBUFFER,b.__webglFramebuffer[ne]),b.__webglDepthbuffer[ne]===void 0)b.__webglDepthbuffer[ne]=i.createRenderbuffer(),Je(b.__webglDepthbuffer[ne],A,!1);else{let Q=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,he=b.__webglDepthbuffer[ne];i.bindRenderbuffer(i.RENDERBUFFER,he),i.framebufferRenderbuffer(i.FRAMEBUFFER,Q,i.RENDERBUFFER,he)}}else if(A.texture.mipmaps.length>0?t.bindFramebuffer(i.FRAMEBUFFER,b.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,b.__webglFramebuffer),b.__webglDepthbuffer===void 0)b.__webglDepthbuffer=i.createRenderbuffer(),Je(b.__webglDepthbuffer,A,!1);else{let Q=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,he=b.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,he),i.framebufferRenderbuffer(i.FRAMEBUFFER,Q,i.RENDERBUFFER,he)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function ht(A,b,V){let ne=n.get(A);b!==void 0&&xe(ne.__webglFramebuffer,A,A.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),V!==void 0&&rt(A)}function xt(A){let b=A.texture,V=n.get(A),ne=n.get(b);A.addEventListener("dispose",F),N(A);let Q=A.textures,he=A.isWebGLCubeRenderTarget===!0,pe=Q.length>1;if(pe||(ne.__webglTexture===void 0&&(ne.__webglTexture=i.createTexture()),ne.__version=b.version,a.memory.textures++),he){V.__webglFramebuffer=[];for(let K=0;K<6;K++)if(b.mipmaps.length>0){V.__webglFramebuffer[K]=[];for(let j=0;j<b.mipmaps.length;j++)V.__webglFramebuffer[K][j]=i.createFramebuffer()}else V.__webglFramebuffer[K]=i.createFramebuffer()}else{if(b.mipmaps.length>0){V.__webglFramebuffer=[];for(let K=0;K<b.mipmaps.length;K++)V.__webglFramebuffer[K]=i.createFramebuffer()}else V.__webglFramebuffer=i.createFramebuffer();if(pe)for(let K=0,j=Q.length;K<j;K++){let de=n.get(Q[K]);de.__webglTexture===void 0&&(de.__webglTexture=i.createTexture(),a.memory.textures++)}if(A.samples>0&&ce(A)===!1){V.__webglMultisampledFramebuffer=i.createFramebuffer(),V.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,V.__webglMultisampledFramebuffer);for(let K=0;K<Q.length;K++){let j=Q[K];V.__webglColorRenderbuffer[K]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,V.__webglColorRenderbuffer[K]);let de=r.convert(j.format,j.colorSpace),Ce=r.convert(j.type),I=y(j.internalFormat,de,Ce,j.normalized,j.colorSpace,A.isXRRenderTarget===!0),J=bt(A);i.renderbufferStorageMultisample(i.RENDERBUFFER,J,I,A.width,A.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+K,i.RENDERBUFFER,V.__webglColorRenderbuffer[K])}i.bindRenderbuffer(i.RENDERBUFFER,null),A.depthBuffer&&(V.__webglDepthRenderbuffer=i.createRenderbuffer(),Je(V.__webglDepthRenderbuffer,A,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(he){t.bindTexture(i.TEXTURE_CUBE_MAP,ne.__webglTexture),it(i.TEXTURE_CUBE_MAP,b);for(let K=0;K<6;K++)if(b.mipmaps.length>0)for(let j=0;j<b.mipmaps.length;j++)xe(V.__webglFramebuffer[K][j],A,b,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+K,j);else xe(V.__webglFramebuffer[K],A,b,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+K,0);T(b)?S(i.TEXTURE_CUBE_MAP):b.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,b.mipmaps.length-1),t.unbindTexture()}else if(pe){for(let K=0,j=Q.length;K<j;K++){let de=Q[K],Ce=n.get(de),I=i.TEXTURE_2D;(A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(I=A.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(I,Ce.__webglTexture),it(I,de),xe(V.__webglFramebuffer,A,de,i.COLOR_ATTACHMENT0+K,I,0),T(de)&&S(I)}t.unbindTexture()}else{let K=i.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(K=A.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(K,ne.__webglTexture),it(K,b),b.mipmaps.length>0)for(let j=0;j<b.mipmaps.length;j++)xe(V.__webglFramebuffer[j],A,b,i.COLOR_ATTACHMENT0,K,j);else xe(V.__webglFramebuffer,A,b,i.COLOR_ATTACHMENT0,K,0);T(b)?S(K):b.mipmaps.length>0&&i.texParameteri(K,i.TEXTURE_MAX_LEVEL,b.mipmaps.length-1),t.unbindTexture()}A.depthBuffer&&rt(A)}function B(A){let b=A.textures;for(let V=0,ne=b.length;V<ne;V++){let Q=b[V];if(T(Q)&&Q.mipmapsAutoUpdate===!0){let he=E(A),pe=n.get(Q).__webglTexture;t.bindTexture(he,pe),S(he),t.unbindTexture()}}}let Bt=[];function at(A){if(A.samples>0){if(ce(A)===!1){let b=A.textures,V=A.width,ne=A.height,Q=i.COLOR_BUFFER_BIT,he=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,pe=n.get(A),K=b.length>1;if(K)for(let de=0;de<b.length;de++)t.bindFramebuffer(i.FRAMEBUFFER,pe.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+de,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,pe.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+de,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,pe.__webglMultisampledFramebuffer),A.texture.mipmaps.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,pe.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,pe.__webglFramebuffer);for(let de=0;de<b.length;de++){if(A.resolveDepthBuffer&&(A.depthBuffer&&(Q|=i.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&(Q|=i.STENCIL_BUFFER_BIT)),K){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,pe.__webglColorRenderbuffer[de]);let Ce=n.get(b[de]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Ce,0)}i.blitFramebuffer(0,0,V,ne,0,0,V,ne,Q,i.NEAREST),l===!0&&(Bt.length=0,Bt.push(i.COLOR_ATTACHMENT0+de),A.depthBuffer&&A.storeMultisampledDepthBuffer===!1&&Bt.push(he),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Bt))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),K)for(let de=0;de<b.length;de++){t.bindFramebuffer(i.FRAMEBUFFER,pe.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+de,i.RENDERBUFFER,pe.__webglColorRenderbuffer[de]);let Ce=n.get(b[de]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,pe.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+de,i.TEXTURE_2D,Ce,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,pe.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.storeMultisampledDepthBuffer===!1&&l){let b=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[b])}}}function bt(A){return Math.min(s.maxSamples,A.samples)}function ce(A){let b=n.get(A);return A.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&b.__useRenderToTexture!==!1}function Ut(A){let b=a.render.frame;h.get(A)!==b&&(h.set(A,b),A.update())}function Ve(A,b){let V=A.colorSpace,ne=A.format,Q=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||V!==ha&&V!==Li&&(lt.getTransfer(V)===_t?(ne!==Qn||Q!==wn)&&He("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):We("WebGLTextures: Unsupported texture color space:",V)),b}function Ye(A){return typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement?(c.width=A.naturalWidth||A.width,c.height=A.naturalHeight||A.height):typeof VideoFrame<"u"&&A instanceof VideoFrame?(c.width=A.displayWidth,c.height=A.displayHeight):(c.width=A.width,c.height=A.height),c}this.allocateTextureUnit=qe,this.resetTextureUnits=Y,this.getTextureUnits=re,this.setTextureUnits=Ee,this.setTexture2D=ve,this.setTexture2DArray=Re,this.setTexture3D=Be,this.setTextureCube=ye,this.rebindTextures=ht,this.setupRenderTarget=xt,this.updateRenderTargetMipmap=B,this.updateMultisampleRenderTarget=at,this.setupDepthRenderbuffer=rt,this.setupFrameBufferTexture=xe,this.useMultisampledRTT=ce,this.dispose=L}function Rb(i,e){function t(n,s=Li){let r,a=lt.getTransfer(s);if(n===wn)return i.UNSIGNED_BYTE;if(n===$l)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Yl)return i.UNSIGNED_SHORT_5_5_5_1;if(n===bu)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Mu)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===vu)return i.BYTE;if(n===yu)return i.SHORT;if(n===Pr)return i.UNSIGNED_SHORT;if(n===ql)return i.INT;if(n===jn)return i.UNSIGNED_INT;if(n===vn)return i.FLOAT;if(n===Yt)return i.HALF_FLOAT;if(n===Su)return i.ALPHA;if(n===wu)return i.RGB;if(n===Qn)return i.RGBA;if(n===ci)return i.DEPTH_COMPONENT;if(n===fi)return i.DEPTH_STENCIL;if(n===Zl)return i.RED;if(n===Jl)return i.RED_INTEGER;if(n===rs)return i.RG;if(n===Kl)return i.RG_INTEGER;if(n===jl)return i.RGBA_INTEGER;if(n===Ja||n===Ka||n===ja||n===Qa)if(a===_t)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Ja)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Ka)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===ja)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Qa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Ja)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Ka)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===ja)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Qa)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Ql||n===ec||n===tc||n===nc)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Ql)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===ec)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===tc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===nc)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===ic||n===sc||n===rc||n===ac||n===oc||n===eo||n===lc)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===ic||n===sc)return a===_t?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===rc)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===ac)return r.COMPRESSED_R11_EAC;if(n===oc)return r.COMPRESSED_SIGNED_R11_EAC;if(n===eo)return r.COMPRESSED_RG11_EAC;if(n===lc)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===cc||n===hc||n===uc||n===dc||n===fc||n===pc||n===mc||n===gc||n===xc||n===_c||n===vc||n===yc||n===bc||n===Mc)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===cc)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===hc)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===uc)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===dc)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===fc)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===pc)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===mc)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===gc)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===xc)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===_c)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===vc)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===yc)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===bc)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Mc)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Sc||n===wc||n===Tc)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Sc)return a===_t?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===wc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Tc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Ec||n===Ac||n===to||n===Rc)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===Ec)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Ac)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===to)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Rc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Ds?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var Cb=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Pb=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,qu=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new va(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Ht({vertexShader:Cb,fragmentShader:Pb,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Ue(new Sn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},$u=class extends hi{constructor(e,t){super();let n=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,d=null,u=null,f=null,p=null,_=typeof XRWebGLBinding<"u",m=new qu,g={},v=t.getContextAttributes(),T=null,S=null,E=[],y=[],x=new te,w=null,N=null,R=new rn;R.viewport=new St;let C=new rn;C.viewport=new St;let F=[R,C],P=new Vl,k=null,L=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Z){let ve=E[Z];return ve===void 0&&(ve=new gr,E[Z]=ve),ve.getTargetRaySpace()},this.getControllerGrip=function(Z){let ve=E[Z];return ve===void 0&&(ve=new gr,E[Z]=ve),ve.getGripSpace()},this.getHand=function(Z){let ve=E[Z];return ve===void 0&&(ve=new gr,E[Z]=ve),ve.getHandSpace()};function z(Z){let ve=y.indexOf(Z.inputSource);if(ve===-1)return;let Re=E[ve];Re!==void 0&&(Re.update(Z.inputSource,Z.frame,c||a),Re.dispatchEvent({type:Z.type,data:Z.inputSource}))}function U(){s.removeEventListener("select",z),s.removeEventListener("selectstart",z),s.removeEventListener("selectend",z),s.removeEventListener("squeeze",z),s.removeEventListener("squeezestart",z),s.removeEventListener("squeezeend",z),s.removeEventListener("end",U),s.removeEventListener("inputsourceschange",X);for(let Z=0;Z<E.length;Z++){let ve=y[Z];ve!==null&&(y[Z]=null,E[Z].disconnect(ve))}k=null,L=null,m.reset();for(let Z in g)delete g[Z];if(e.setRenderTarget(T),f=null,u=null,d=null,s=null,S=null,qe.stop(),n.isPresenting=!1,e.setPixelRatio(w),e.setSize(x.width,x.height,!1),N!==null){let Z=N.camera;Z.fov=N.fov,Z.zoom=N.zoom,Z.updateProjectionMatrix(),N=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Z){r=Z,n.isPresenting===!0&&He("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Z){o=Z,n.isPresenting===!0&&He("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(Z){c=Z},this.getBaseLayer=function(){return u!==null?u:f},this.getBinding=function(){return d===null&&_&&(d=new XRWebGLBinding(s,t)),d},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(Z){if(s=Z,s!==null){if(T=e.getRenderTarget(),s.addEventListener("select",z),s.addEventListener("selectstart",z),s.addEventListener("selectend",z),s.addEventListener("squeeze",z),s.addEventListener("squeezestart",z),s.addEventListener("squeezeend",z),s.addEventListener("end",U),s.addEventListener("inputsourceschange",X),v.xrCompatible!==!0&&await t.makeXRCompatible(),w=e.getPixelRatio(),e.getSize(x),_&&"createProjectionLayer"in XRWebGLBinding.prototype){let Re=null,Be=null,ye=null;v.depth&&(ye=v.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Re=v.stencil?fi:ci,Be=v.stencil?Ds:jn);let ke={colorFormat:t.RGBA8,depthFormat:ye,scaleFactor:r};d=this.getBinding(),u=d.createProjectionLayer(ke),s.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),S=new Ot(u.textureWidth,u.textureHeight,{format:Qn,type:wn,depthTexture:new Ai(u.textureWidth,u.textureHeight,Be,void 0,void 0,void 0,void 0,void 0,void 0,Re),stencilBuffer:v.stencil,colorSpace:e.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{let Re={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,t,Re),s.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),S=new Ot(f.framebufferWidth,f.framebufferHeight,{format:Qn,type:wn,colorSpace:e.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}S.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),qe.setContext(s),qe.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function X(Z){for(let ve=0;ve<Z.removed.length;ve++){let Re=Z.removed[ve],Be=y.indexOf(Re);Be>=0&&(y[Be]=null,E[Be].disconnect(Re))}for(let ve=0;ve<Z.added.length;ve++){let Re=Z.added[ve],Be=y.indexOf(Re);if(Be===-1){for(let ke=0;ke<E.length;ke++)if(ke>=y.length){y.push(Re),Be=ke;break}else if(y[ke]===null){y[ke]=Re,Be=ke;break}if(Be===-1)break}let ye=E[Be];ye&&ye.connect(Re)}}function H(Z,ve){ve===null?Z.matrixWorld.copy(Z.matrix):Z.matrixWorld.multiplyMatrices(ve.matrixWorld,Z.matrix),Z.matrixWorldInverse.copy(Z.matrixWorld).invert()}this.updateCamera=function(Z){if(s===null)return;let ve=Z.near,Re=Z.far;m.texture!==null&&(m.depthNear>0&&(ve=m.depthNear),m.depthFar>0&&(Re=m.depthFar)),P.near=C.near=R.near=ve,P.far=C.far=R.far=Re,(k!==P.near||L!==P.far)&&(s.updateRenderState({depthNear:P.near,depthFar:P.far}),k=P.near,L=P.far),P.layers.mask=Z.layers.mask|6,R.layers.mask=P.layers.mask&-5,C.layers.mask=P.layers.mask&-3;let Be=Z.parent,ye=P.cameras;H(P,Be);for(let ke=0;ke<ye.length;ke++)H(ye[ke],Be);P.projectionMatrix.copy(R.projectionMatrix),P.projectionMatrixInverse.copy(R.projectionMatrixInverse),N===null&&Z.isPerspectiveCamera&&(N={camera:Z,fov:Z.fov,zoom:Z.zoom}),Y(Z,P,Be)};function Y(Z,ve,Re){Re===null?Z.matrix.copy(ve.matrixWorld):(Z.matrix.copy(Re.matrixWorld),Z.matrix.invert(),Z.matrix.multiply(ve.matrixWorld)),Z.matrix.decompose(Z.position,Z.quaternion,Z.scale),Z.updateMatrixWorld(!0),Z.projectionMatrix.copy(ve.projectionMatrix),Z.projectionMatrixInverse.copy(ve.projectionMatrixInverse),Z.isPerspectiveCamera&&(Z.fov=fr*2*Math.atan(1/Z.projectionMatrix.elements[5]),Z.zoom=1)}this.getCamera=function(){return P},this.getFoveation=function(){if(!(u===null&&f===null))return l},this.setFoveation=function(Z){l=Z,u!==null&&(u.fixedFoveation=Z),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=Z)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(P)},this.getCameraTexture=function(Z){return g[Z]};let re=null;function Ee(Z,ve){if(h=ve.getViewerPose(c||a),p=ve,h!==null){let Re=h.views;f!==null&&(e.setRenderTargetFramebuffer(S,f.framebuffer),e.setRenderTarget(S));let Be=!1;Re.length!==P.cameras.length&&(P.cameras.length=0,Be=!0);for(let Ge=0;Ge<Re.length;Ge++){let it=Re[Ge],pt=null;if(f!==null)pt=f.getViewport(it);else{let ue=d.getViewSubImage(u,it);pt=ue.viewport,Ge===0&&(e.setRenderTargetTextures(S,ue.colorTexture,ue.depthStencilTexture),e.setRenderTarget(S))}let ee=F[Ge];ee===void 0&&(ee=new rn,ee.layers.enable(Ge),ee.viewport=new St,F[Ge]=ee),ee.matrix.fromArray(it.transform.matrix),ee.matrix.decompose(ee.position,ee.quaternion,ee.scale),ee.projectionMatrix.fromArray(it.projectionMatrix),ee.projectionMatrixInverse.copy(ee.projectionMatrix).invert(),ee.viewport.set(pt.x,pt.y,pt.width,pt.height),Ge===0&&(P.matrix.copy(ee.matrix),P.matrix.decompose(P.position,P.quaternion,P.scale)),Be===!0&&P.cameras.push(ee)}let ye=s.enabledFeatures;if(ye&&ye.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&_){d=n.getBinding();let Ge=d.getDepthInformation(Re[0]);Ge&&Ge.isValid&&Ge.texture&&m.init(Ge,s.renderState)}if(ye&&ye.includes("camera-access")&&_){e.state.unbindTexture(),d=n.getBinding();for(let Ge=0;Ge<Re.length;Ge++){let it=Re[Ge].camera;if(it){let pt=g[it];pt||(pt=new va,g[it]=pt);let ee=d.getCameraImage(it);pt.sourceTexture=ee}}}}for(let Re=0;Re<E.length;Re++){let Be=y[Re],ye=E[Re];Be!==null&&ye!==void 0&&ye.update(Be,ve,c||a)}re&&re(Z,ve),ve.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ve}),p=null}let qe=new Gp;qe.setAnimationLoop(Ee),this.setAnimationLoop=function(Z){re=Z},this.dispose=function(){}}},Ib=new mt,jp=new Ze;jp.set(-1,0,0,0,1,0,0,0,1);function Lb(i,e){function t(m,g){m.matrixAutoUpdate===!0&&m.updateMatrix(),g.value.copy(m.matrix)}function n(m,g){g.color.getRGB(m.fogColor.value,Du(i)),g.isFog?(m.fogNear.value=g.near,m.fogFar.value=g.far):g.isFogExp2&&(m.fogDensity.value=g.density)}function s(m,g,v,T,S){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(m,g):g.isMeshLambertMaterial?(r(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(m,g),d(m,g)):g.isMeshPhongMaterial?(r(m,g),h(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(m,g),u(m,g),g.isMeshPhysicalMaterial&&f(m,g,S)):g.isMeshMatcapMaterial?(r(m,g),p(m,g)):g.isMeshDepthMaterial?r(m,g):g.isMeshDistanceMaterial?(r(m,g),_(m,g)):g.isMeshNormalMaterial?r(m,g):g.isLineBasicMaterial?(a(m,g),g.isLineDashedMaterial&&o(m,g)):g.isPointsMaterial?l(m,g,v,T):g.isSpriteMaterial?c(m,g):g.isShadowMaterial?(m.color.value.copy(g.color),m.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(m,g){m.opacity.value=g.opacity,g.color&&m.diffuse.value.copy(g.color),g.emissive&&m.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(m.map.value=g.map,t(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.bumpMap&&(m.bumpMap.value=g.bumpMap,t(g.bumpMap,m.bumpMapTransform),m.bumpScale.value=g.bumpScale,g.side===Gt&&(m.bumpScale.value*=-1)),g.normalMap&&(m.normalMap.value=g.normalMap,t(g.normalMap,m.normalMapTransform),m.normalScale.value.copy(g.normalScale),g.side===Gt&&m.normalScale.value.negate()),g.displacementMap&&(m.displacementMap.value=g.displacementMap,t(g.displacementMap,m.displacementMapTransform),m.displacementScale.value=g.displacementScale,m.displacementBias.value=g.displacementBias),g.emissiveMap&&(m.emissiveMap.value=g.emissiveMap,t(g.emissiveMap,m.emissiveMapTransform)),g.specularMap&&(m.specularMap.value=g.specularMap,t(g.specularMap,m.specularMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest);let v=e.get(g),T=v.envMap,S=v.envMapRotation;T&&(m.envMap.value=T,m.envMapRotation.value.setFromMatrix4(Ib.makeRotationFromEuler(S)).transpose(),T.isCubeTexture&&T.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(jp),m.reflectivity.value=g.reflectivity,m.ior.value=g.ior,m.refractionRatio.value=g.refractionRatio),g.lightMap&&(m.lightMap.value=g.lightMap,m.lightMapIntensity.value=g.lightMapIntensity,t(g.lightMap,m.lightMapTransform)),g.aoMap&&(m.aoMap.value=g.aoMap,m.aoMapIntensity.value=g.aoMapIntensity,t(g.aoMap,m.aoMapTransform))}function a(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,g.map&&(m.map.value=g.map,t(g.map,m.mapTransform))}function o(m,g){m.dashSize.value=g.dashSize,m.totalSize.value=g.dashSize+g.gapSize,m.scale.value=g.scale}function l(m,g,v,T){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.size.value=g.size*v,m.scale.value=T*.5,g.map&&(m.map.value=g.map,t(g.map,m.uvTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function c(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.rotation.value=g.rotation,g.map&&(m.map.value=g.map,t(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function h(m,g){m.specular.value.copy(g.specular),m.shininess.value=Math.max(g.shininess,1e-4)}function d(m,g){g.gradientMap&&(m.gradientMap.value=g.gradientMap)}function u(m,g){m.metalness.value=g.metalness,g.metalnessMap&&(m.metalnessMap.value=g.metalnessMap,t(g.metalnessMap,m.metalnessMapTransform)),m.roughness.value=g.roughness,g.roughnessMap&&(m.roughnessMap.value=g.roughnessMap,t(g.roughnessMap,m.roughnessMapTransform)),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)}function f(m,g,v){m.ior.value=g.ior,g.diffuseRoughness>0&&(m.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=g.diffuseRoughnessMap,t(g.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),g.sheen>0&&(m.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),m.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(m.sheenColorMap.value=g.sheenColorMap,t(g.sheenColorMap,m.sheenColorMapTransform)),g.sheenRoughnessMap&&(m.sheenRoughnessMap.value=g.sheenRoughnessMap,t(g.sheenRoughnessMap,m.sheenRoughnessMapTransform))),g.clearcoat>0&&(m.clearcoat.value=g.clearcoat,m.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(m.clearcoatMap.value=g.clearcoatMap,t(g.clearcoatMap,m.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,t(g.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(m.clearcoatNormalMap.value=g.clearcoatNormalMap,t(g.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===Gt&&m.clearcoatNormalScale.value.negate())),g.dispersion>0&&(m.dispersion.value=g.dispersion),g.retroreflectivity>0&&(m.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(m.iridescence.value=g.iridescence,m.iridescenceIOR.value=g.iridescenceIOR,m.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(m.iridescenceMap.value=g.iridescenceMap,t(g.iridescenceMap,m.iridescenceMapTransform)),g.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=g.iridescenceThicknessMap,t(g.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),g.transmission>0&&(m.transmission.value=g.transmission,m.transmissionSamplerMap.value=v.texture,m.transmissionSamplerSize.value.set(v.width,v.height),g.transmissionMap&&(m.transmissionMap.value=g.transmissionMap,t(g.transmissionMap,m.transmissionMapTransform)),m.thickness.value=g.thickness,g.thicknessMap&&(m.thicknessMap.value=g.thicknessMap,t(g.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=g.attenuationDistance,m.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(m.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(m.anisotropyMap.value=g.anisotropyMap,t(g.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=g.specularIntensity,m.specularColor.value.copy(g.specularColor),g.specularColorMap&&(m.specularColorMap.value=g.specularColorMap,t(g.specularColorMap,m.specularColorMapTransform)),g.specularIntensityMap&&(m.specularIntensityMap.value=g.specularIntensityMap,t(g.specularIntensityMap,m.specularIntensityMapTransform))}function p(m,g){g.matcap&&(m.matcap.value=g.matcap)}function _(m,g){let v=e.get(g).light;m.referencePosition.value.setFromMatrixPosition(v.matrixWorld),m.nearDistance.value=v.shadow.camera.near,m.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Db(i,e,t,n){let s={},r={};function a(v,T){let S=T.program;n.uniformBlockBinding(v,S,s[v.id])}function o(v,T){let S=s[v.id];S===void 0&&(p(v),S=l(v),s[v.id]=S,v.addEventListener("dispose",m));let E=T.program;n.updateUBOMapping(v,E);let y=e.render.frame;r[v.id]!==y&&(c(v),r[v.id]=y)}function l(v){let T=i.createBuffer(),S=v.__size,E=v.usage;return i.bindBuffer(i.UNIFORM_BUFFER,T),i.bufferData(i.UNIFORM_BUFFER,S,E),i.bindBuffer(i.UNIFORM_BUFFER,null),T}function c(v){let T=s[v.id],S=v.uniforms,E=v.__cache;i.bindBuffer(i.UNIFORM_BUFFER,T);for(let y=0,x=S.length;y<x;y++){let w=S[y];if(Array.isArray(w))for(let N=0,R=w.length;N<R;N++)h(w[N],y,N,E);else h(w,y,0,E)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(v,T,S,E){if(u(v,T,S,E)===!0){let y=v.__offset,x=v.value;if(Array.isArray(x)){let w=0;for(let N=0;N<x.length;N++){let R=x[N],C=_(R,!0);d(R,v.__data,w),w+=C.storage/Float32Array.BYTES_PER_ELEMENT}}else d(x,v.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,y,v.__data)}}function d(v,T,S){typeof v=="number"||typeof v=="boolean"?T[S]=v:v.isMatrix3?(T[S]=v.elements[0],T[S+1]=v.elements[1],T[S+2]=v.elements[2],T[S+3]=0,T[S+4]=v.elements[3],T[S+5]=v.elements[4],T[S+6]=v.elements[5],T[S+7]=0,T[S+8]=v.elements[6],T[S+9]=v.elements[7],T[S+10]=v.elements[8],T[S+11]=0):ArrayBuffer.isView(v)?T.set(v.subarray(0,T.length-S),S):v.toArray(T,S)}function u(v,T,S,E){let y=v.value,x=T+"_"+S;if(Array.isArray(y)){E[x]===void 0&&(E[x]=[]);let w=E[x],N=!1;for(let R=0;R<y.length;R++)f(y[R],w,R)===!0&&(N=!0);return N}return f(y,E,x)}function f(v,T,S){if(T[S]===void 0)return typeof v=="number"||typeof v=="boolean"?T[S]=v:ArrayBuffer.isView(v)?T[S]=v.slice():T[S]=v.clone(),!0;{let E=T[S];if(typeof v=="number"||typeof v=="boolean"){if(E!==v)return T[S]=v,!0}else{if(ArrayBuffer.isView(v))return!0;if(E.equals(v)===!1)return E.copy(v),!0}}return!1}function p(v){let T=v.uniforms,S=0,E=16;for(let x=0,w=T.length;x<w;x++){let N=Array.isArray(T[x])?T[x]:[T[x]];for(let R=0,C=N.length;R<C;R++){let F=N[R],P=Array.isArray(F.value)?F.value:[F.value],k=Array.isArray(T[x])||Array.isArray(F.value),L=S;for(let U=0,X=P.length;U<X;U++){let H=P[U],Y=_(H,k),re=S%E,Ee=re%Y.boundary,qe=re+Ee;S+=Ee,qe!==0&&E-qe<Y.storage&&(S+=E-qe),U===0&&(L=S),S+=Y.storage}let z=F.type==="int"?Int32Array:F.type==="uint"?Uint32Array:Float32Array;F.__data=new z((S-L)/Float32Array.BYTES_PER_ELEMENT),F.__offset=L}}let y=S%E;return y>0&&(S+=E-y),v.__size=S,v.__cache={},this}function _(v,T){let S={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(S.boundary=4,S.storage=4):v.isVector2?(S.boundary=8,S.storage=8):v.isVector3||v.isColor?(S.boundary=16,S.storage=12):v.isVector4?(S.boundary=16,S.storage=16):v.isMatrix3?(S.boundary=16,S.storage=48):v.isMatrix4?(S.boundary=16,S.storage=64):v.isTexture?He("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(v)?(S.boundary=16,S.storage=v.byteLength):He("WebGLRenderer: Unsupported uniform value type.",v),T===!0&&(S.boundary=16,S.storage=Math.ceil(S.storage/16)*16),S}function m(v){let T=v.target;T.removeEventListener("dispose",m),i.deleteBuffer(s[T.id]),delete s[T.id],delete r[T.id]}function g(){for(let v in s)i.deleteBuffer(s[v]);s={},r={}}return{bind:a,update:o,dispose:g}}var Nb=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),pi=null;function Ub(){return pi===null&&(pi=new ga(Nb,16,16,rs,Yt),pi.name="DFG_LUT",pi.minFilter=gn,pi.magFilter=gn,pi.wrapS=oi,pi.wrapT=oi,pi.generateMipmaps=!1,pi.needsUpdate=!0),pi}var Dc=class{constructor(e={}){let{canvas:t=lp(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:u=!1,outputBufferType:f=wn}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=a;let _=f,m=new Set([jl,Kl,Jl]),g=new Set([wn,jn,Pr,Ds,$l,Yl]),v=new Uint32Array(4),T=new Int32Array(4),S={textures:[],min:[],max:[],resolution:[],intensity:[]},E=null,y=null,x=[],w=[],N=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=di,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let R=this,C=!1,F=null,P=null,k=null,L=null;this._outputColorSpace=$t;let z=0,U=0,X=null,H=-1,Y=null,re=new St,Ee=new St,qe=null,Z=new Se(0),ve=0,Re=t.width,Be=t.height,ye=1,ke=null,At=null,Ge=new St(0,0,Re,Be),it=new St(0,0,Re,Be),pt=!1,ee=new ji,ue=new wl,le=!1,Ae=!1,xe=new mt,Je=new D,Fe=new St,rt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ht=!1;function xt(){return X===null?ye:1}let B=n;function Bt(M,O){return t.getContext(M,O)}let at,bt,ce,Ut,Ve,Ye,A,b,V,ne,Q,he,pe,K,j,de,Ce,I,J,ie,ae,_e,be;try{let M={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"188"}`),t.addEventListener("webglcontextlost",Qe,!1),t.addEventListener("webglcontextrestored",Ne,!1),t.addEventListener("webglcontextcreationerror",Me,!1),B===null){let O="webgl2";if(B=Bt(O,M),B===null)throw Bt(O)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Xe()}catch(M){throw t.removeEventListener("webglcontextlost",Qe,!1),t.removeEventListener("webglcontextrestored",Ne,!1),t.removeEventListener("webglcontextcreationerror",Me,!1),We("WebGLRenderer: "+M.message),M}function Xe(){at=new qv(B),at.init(),ae=new Rb(B,at),bt=new Uv(B,at,e,ae),ce=new Eb(B,at),bt.reversedDepthBuffer&&u&&ce.buffers.depth.setReversed(!0),P=B.createFramebuffer(),k=B.createFramebuffer(),L=B.createFramebuffer(),Ut=new Zv(B),Ve=new db,Ye=new Ab(B,at,ce,Ve,bt,ae,Ut),A=new Xv(R),b=new Yg(B),_e=new Dv(B,b),V=new $v(B,b,Ut,_e),ne=new Kv(B,V,b,_e,Ut),I=new Jv(B,bt,Ye),j=new Fv(Ve),Q=new ub(R,A,at,bt,_e,j),he=new Lb(R,Ve),pe=new pb,K=new yb(at),Ce=new Lv(R,A,ce,ne,p,l),de=new Tb(R,ne,bt),be=new Db(B,Ut,bt,ce),J=new Nv(B,at,Ut),ie=new Yv(B,at,Ut),Ut.programs=Q.programs,R.capabilities=bt,R.extensions=at,R.properties=Ve,R.renderLists=pe,R.shadowMap=de,R.state=ce,R.info=Ut}_!==wn&&(N=new Qv(_,t.width,t.height,o,s,r));let se=new $u(R,B);this.xr=se,this.getContext=function(){return B},this.getContextAttributes=function(){return B.getContextAttributes()},this.forceContextLoss=function(){let M=at.get("WEBGL_lose_context");M&&M.loseContext()},this.forceContextRestore=function(){let M=at.get("WEBGL_lose_context");M&&M.restoreContext()},this.getPixelRatio=function(){return ye},this.setPixelRatio=function(M){M===void 0||M===ye||(ye=M,this.setSize(Re,Be,!1))},this.getSize=function(M){return M.set(Re,Be)},this.setSize=function(M,O,$=!0){if(se.isPresenting){He("WebGLRenderer: Can't change size while VR device is presenting.");return}Re=M,Be=O,t.width=Math.floor(M*ye),t.height=Math.floor(O*ye),$===!0&&(t.style.width=M+"px",t.style.height=O+"px"),N!==null&&N.setSize(t.width,t.height),this.setViewport(0,0,M,O)},this.getDrawingBufferSize=function(M){return M.set(Re*ye,Be*ye).floor()},this.setDrawingBufferSize=function(M,O,$){Re=M,Be=O,ye=$,t.width=Math.floor(M*$),t.height=Math.floor(O*$),N!==null&&N.setSize(t.width,t.height),this.setViewport(0,0,M,O)},this.setEffects=function(M){if(_===wn){We("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(M){for(let O=0;O<M.length;O++)if(M[O].isOutputPass===!0){He("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}N.setEffects(M||[])},this.getCurrentViewport=function(M){return M.copy(re)},this.getViewport=function(M){return M.copy(Ge)},this.setViewport=function(M,O,$,W){M.isVector4?Ge.set(M.x,M.y,M.z,M.w):Ge.set(M,O,$,W),ce.viewport(re.copy(Ge).multiplyScalar(xt()).round())},this.getScissor=function(M){return M.copy(it)},this.setScissor=function(M,O,$,W){M.isVector4?it.set(M.x,M.y,M.z,M.w):it.set(M,O,$,W),ce.scissor(Ee.copy(it).multiplyScalar(xt()).round())},this.getScissorTest=function(){return pt},this.setScissorTest=function(M){ce.setScissorTest(pt=M)},this.setOpaqueSort=function(M){ke=M},this.setTransparentSort=function(M){At=M},this.getClearColor=function(M){return M.copy(Ce.getClearColor())},this.setClearColor=function(){Ce.setClearColor(...arguments)},this.getClearAlpha=function(){return Ce.getClearAlpha()},this.setClearAlpha=function(){Ce.setClearAlpha(...arguments)},this.clear=function(M=!0,O=!0,$=!0){let W=0;if(M){let q=!1;if(X!==null){let me=X.texture.format;q=m.has(me)}if(q){let me=X.texture.type,Pe=g.has(me),ge=Ce.getClearColor(),Te=Ce.getClearAlpha(),Oe=ge.r,$e=ge.g,ut=ge.b;Pe?(v[0]=Oe,v[1]=$e,v[2]=ut,v[3]=Te,B.clearBufferuiv(B.COLOR,0,v)):(T[0]=Oe,T[1]=$e,T[2]=ut,T[3]=Te,B.clearBufferiv(B.COLOR,0,T))}else W|=B.COLOR_BUFFER_BIT}O&&(W|=B.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),$&&(W|=B.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),W!==0&&B.clear(W)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(M){M.setRenderer(this),F=M},this.dispose=function(){t.removeEventListener("webglcontextlost",Qe,!1),t.removeEventListener("webglcontextrestored",Ne,!1),t.removeEventListener("webglcontextcreationerror",Me,!1),N!==null&&N.dispose(),Ce.dispose(),pe.dispose(),K.dispose(),Ye.dispose(),Ve.dispose(),A.dispose(),ne.dispose(),V.dispose(),_e.dispose(),be.dispose(),Q.dispose(),se.dispose(),se.removeEventListener("sessionstart",Dd),se.removeEventListener("sessionend",Nd),ms.stop()};function Qe(M){M.preventDefault(),Cu("WebGLRenderer: Context Lost."),C=!0}function Ne(){Cu("WebGLRenderer: Context Restored."),C=!1;let M=Ut.autoReset,O=de.enabled,$=de.autoUpdate,W=de.needsUpdate,q=de.type;Xe(),Ut.autoReset=M,de.enabled=O,de.autoUpdate=$,de.needsUpdate=W,de.type=q}function Me(M){We("WebGLRenderer: A WebGL context could not be created. Reason: ",M.statusMessage)}function tt(M){let O=M.target;O.removeEventListener("dispose",tt),kt(O)}function kt(M){qn(M),Ve.remove(M)}function qn(M){let O=Ve.get(M).programs;O!==void 0&&(O.forEach(function($){Q.releaseProgram($)}),(M.isShaderMaterial||M.isNodeMaterial)&&Q.releaseShaderCache(M))}this.renderBufferDirect=function(M,O,$,W,q,me){O===null&&(O=rt);let Pe=q.isMesh&&q.matrixWorld.determinantAffine()<0,ge=u0(M,O,$,W,q);ce.setMaterial(W,Pe);let Te=$.index,Oe=1;if(W.wireframe===!0){if(Te=V.getWireframeAttribute($),Te===void 0)return;Oe=2}let $e=$.drawRange,ut=$.attributes.position,De=$e.start*Oe,ot=($e.start+$e.count)*Oe;me!==null&&(De=Math.max(De,me.start*Oe),ot=Math.min(ot,(me.start+me.count)*Oe)),Te!==null?(De=Math.max(De,0),ot=Math.min(ot,Te.count)):ut!=null&&(De=Math.max(De,0),ot=Math.min(ot,ut.count));let Ft=ot-De;if(Ft<0||Ft===1/0)return;_e.setup(q,W,ge,$,Te);let wt,Mt=J;if(Te!==null&&(wt=b.get(Te),Mt=ie,Mt.setIndex(wt)),q.isMesh)W.wireframe===!0?(ce.setLineWidth(W.wireframeLinewidth*xt()),Mt.setMode(B.LINES)):Mt.setMode(B.TRIANGLES);else if(q.isLine){let en=W.linewidth;en===void 0&&(en=1),ce.setLineWidth(en*xt()),q.isLineSegments?Mt.setMode(B.LINES):q.isLineLoop?Mt.setMode(B.LINE_LOOP):Mt.setMode(B.LINE_STRIP)}else q.isPoints?Mt.setMode(B.POINTS):q.isSprite&&Mt.setMode(B.TRIANGLES);if(q.isBatchedMesh)if(at.get("WEBGL_multi_draw"))Mt.renderMultiDraw(q._multiDrawStarts,q._multiDrawCounts,q._multiDrawCount);else{let en=q._multiDrawStarts,Ie=q._multiDrawCounts,pn=q._multiDrawCount,vt=Te?b.get(Te).bytesPerElement:1,gs=Ve.get(W).currentProgram.getUniforms();for(let tn=0;tn<pn;tn++)gs.setValue(B,"_gl_DrawID",tn),Mt.render(en[tn]/vt,Ie[tn])}else if(q.isInstancedMesh)Mt.renderInstances(De,Ft,q.count);else if($.isInstancedBufferGeometry){let en=$._maxInstanceCount!==void 0?$._maxInstanceCount:1/0,Ie=Math.min($.instanceCount,en);Mt.renderInstances(De,Ft,Ie)}else Mt.render(De,Ft)};function Ld(M,O,$,W){F!==null&&M.isNodeMaterial&&F.setObject(W,M),le===!0&&j.setState(M,$,!1),M.transparent===!0&&M.side===_n&&M.forceSinglePass===!1?(M.side=Gt,M.needsUpdate=!0,Kr(M,O,W),M.side=is,M.needsUpdate=!0,Kr(M,O,W),M.side=_n):Kr(M,O,W)}this.compile=function(M,O,$=null){$===null&&($=M),F!==null&&F.renderStart(M,O,$),y=K.get($),y.init(O),w.push(y),$.traverseVisible(function(q){q.isLight&&q.layers.test(O.layers)&&(y.pushLight(q),q.castShadow&&y.pushShadow(q))}),M!==$&&M.traverseVisible(function(q){q.isLight&&q.layers.test(O.layers)&&(y.pushLight(q),q.castShadow&&y.pushShadow(q))}),y.setupLights(),F!==null&&F.updateLights(y.state.lightsArray),Ae=this.localClippingEnabled,le=j.init(this.clippingPlanes,Ae),le===!0&&j.setGlobalState(this.clippingPlanes,O),F!==null&&de.render(y.state.shadowsArray,$,O);let W=new Set;return M.traverse(function(q){if(!(q.isMesh||q.isPoints||q.isLine||q.isSprite))return;let me=q.material;if(me)if(Array.isArray(me))for(let Pe=0;Pe<me.length;Pe++){let ge=me[Pe];Ld(ge,$,O,q),W.add(ge)}else Ld(me,$,O,q),W.add(me)}),y=w.pop(),F!==null&&F.renderEnd(),W},this.compileAsync=function(M,O,$=null){let W=this.compile(M,O,$);return new Promise(q=>{function me(){if(W.forEach(function(Pe){let Te=Ve.get(Pe).currentProgram;(Te===void 0||Te.isReady())&&W.delete(Pe)}),W.size===0){q(M);return}setTimeout(me,10)}at.get("KHR_parallel_shader_compile")!==null?me():setTimeout(me,10)})};let wh=null;function c0(M){wh&&wh(M)}function Dd(){ms.stop()}function Nd(){ms.start()}let ms=new Gp;ms.setAnimationLoop(c0),typeof self<"u"&&ms.setContext(self),this.setAnimationLoop=function(M){wh=M,se.setAnimationLoop(M),M===null?ms.stop():ms.start()},se.addEventListener("sessionstart",Dd),se.addEventListener("sessionend",Nd),this.render=function(M,O){if(O!==void 0&&O.isCamera!==!0){We("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(C===!0)return;F!==null&&F.renderStart(M,O);let $=se.enabled===!0&&se.isPresenting===!0,W=N!==null&&(X===null||$)&&N.begin(R,X);if(M.matrixWorldAutoUpdate===!0&&M.updateMatrixWorld(),O.parent===null&&O.matrixWorldAutoUpdate===!0&&O.updateMatrixWorld(),se.enabled===!0&&se.isPresenting===!0&&(N===null||N.isCompositing()===!1)&&(se.cameraAutoUpdate===!0&&se.updateCamera(O),O=se.getCamera()),M.isScene===!0&&M.onBeforeRender(R,M,O,X),y=K.get(M,w.length),y.init(O),y.state.textureUnits=Ye.getTextureUnits(),w.push(y),xe.multiplyMatrices(O.projectionMatrix,O.matrixWorldInverse),O.isArrayCamera?ue.setFromArrayCamera(O):ee.setFromProjectionMatrix(xe,kn,O.reversedDepth),Ae=this.localClippingEnabled,le=j.init(this.clippingPlanes,Ae),E=pe.get(M,x.length),E.init(),x.push(E),this.info.render.frame++,se.enabled===!0&&se.isPresenting===!0){let Pe=R.xr.getDepthSensingMesh();Pe!==null&&Th(Pe,O,-1/0,R.sortObjects)}Th(M,O,0,R.sortObjects),E.finish(),F!==null&&F.updateLights(y.state.lightsArray),R.sortObjects===!0&&E.sort(ke,At),ht=se.enabled===!1||se.isPresenting===!1||se.hasDepthSensing()===!1,ht&&Ce.addToRenderList(E,M),this.info.autoReset===!0&&this.info.reset(),le===!0&&j.beginShadows();let q=y.state.shadowsArray;if(de.render(q,M,O),le===!0&&j.endShadows(),(W&&N.hasRenderPass())===!1){let Pe=E.opaque,ge=E.transmissive;if(y.setupLights(),O.isArrayCamera){let Te=O.cameras;if(ge.length>0)for(let Oe=0,$e=Te.length;Oe<$e;Oe++){let ut=Te[Oe];Fd(Pe,ge,M,ut)}ht&&Ce.render(M);for(let Oe=0,$e=Te.length;Oe<$e;Oe++){let ut=Te[Oe];Ud(E,M,ut,ut.viewport)}}else ge.length>0&&Fd(Pe,ge,M,O),ht&&Ce.render(M),Ud(E,M,O)}X!==null&&U===0&&(Ye.updateMultisampleRenderTarget(X),Ye.updateRenderTargetMipmap(X)),W&&N.end(R),M.isScene===!0&&M.onAfterRender(R,M,O),_e.resetDefaultState(),H=-1,Y=null,w.pop(),w.length>0?(y=w[w.length-1],Ye.setTextureUnits(y.state.textureUnits),le===!0&&j.setGlobalState(R.clippingPlanes,y.state.camera)):y=null,x.pop(),x.length>0?E=x[x.length-1]:E=null,F!==null&&F.renderEnd()};function Th(M,O,$,W){if(M.visible===!1)return;if(M.layers.test(O.layers)){if(M.isGroup)$=M.renderOrder;else if(M.isLOD)M.autoUpdate===!0&&M.update(O);else if(M.isLight)y.pushLight(M),M.castShadow&&y.pushShadow(M);else if(M.isSprite){let Pe=O.isArrayCamera?ue:ee;if(!M.frustumCulled||M.intersectsFrustum(Pe)){W&&Fe.setFromMatrixPosition(M.matrixWorld).applyMatrix4(xe);let ge=ne.update(M),Te=M.material;Te.visible&&E.push(M,ge,Te,$,Fe.z,null,O)}}else if(M.isMesh||M.isLine||M.isPoints){let Pe=O.isArrayCamera?ue:ee;if(!M.frustumCulled||M.intersectsFrustum(Pe)){let ge=ne.update(M),Te=M.material;if(W&&(M.boundingSphere!==void 0?(M.boundingSphere===null&&M.computeBoundingSphere(),Fe.copy(M.boundingSphere.center)):(ge.boundingSphere===null&&ge.computeBoundingSphere(),Fe.copy(ge.boundingSphere.center)),Fe.applyMatrix4(M.matrixWorld).applyMatrix4(xe)),Array.isArray(Te)){let Oe=ge.groups;for(let $e=0,ut=Oe.length;$e<ut;$e++){let De=Oe[$e],ot=Te[De.materialIndex];ot&&ot.visible&&E.push(M,ge,ot,$,Fe.z,De,O)}}else Te.visible&&E.push(M,ge,Te,$,Fe.z,null,O)}}}let me=M.children;for(let Pe=0,ge=me.length;Pe<ge;Pe++)Th(me[Pe],O,$,W)}function Ud(M,O,$,W){let{opaque:q,transmissive:me,transparent:Pe}=M;y.setupLightsView($),le===!0&&j.setGlobalState(R.clippingPlanes,$),W&&ce.viewport(re.copy(W)),q.length>0&&Do(q,O,$),me.length>0&&Do(me,O,$),Pe.length>0&&Do(Pe,O,$),ce.buffers.depth.setTest(!0),ce.buffers.depth.setMask(!0),ce.buffers.color.setMask(!0),ce.setPolygonOffset(!1)}function Fd(M,O,$,W){if(($.isScene===!0?$.overrideMaterial:null)!==null)return;if(y.state.transmissionRenderTarget[W.id]===void 0){let De=at.has("EXT_color_buffer_half_float")||at.has("EXT_color_buffer_float");y.state.transmissionRenderTarget[W.id]=new Ot(1,1,{generateMipmaps:!0,type:De?Yt:wn,minFilter:Ls,samples:Math.max(4,bt.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:lt.workingColorSpace})}let me=y.state.transmissionRenderTarget[W.id],Pe=W.viewport||re;me.setSize(Pe.z*R.transmissionResolutionScale,Pe.w*R.transmissionResolutionScale);let ge=R.getRenderTarget(),Te=R.getActiveCubeFace(),Oe=R.getActiveMipmapLevel();R.setRenderTarget(me),R.getClearColor(Z),ve=R.getClearAlpha(),ve<1&&R.setClearColor(16777215,.5),R.clear(),ht&&Ce.render($);let $e=R.toneMapping;R.toneMapping=di;let ut=W.viewport;if(W.viewport!==void 0&&(W.viewport=void 0),y.setupLightsView(W),le===!0&&j.setGlobalState(R.clippingPlanes,W),Do(M,$,W),Ye.updateMultisampleRenderTarget(me),Ye.updateRenderTargetMipmap(me),at.has("WEBGL_multisampled_render_to_texture")===!1){let De=!1;for(let ot=0,Ft=O.length;ot<Ft;ot++){let wt=O[ot],{object:Mt,geometry:en,material:Ie,group:pn}=wt;if(Ie.side===_n&&Mt.layers.test(W.layers)){let vt=Ie.side;Ie.side=Gt,Ie.needsUpdate=!0,Od(Mt,$,W,en,Ie,pn),Ie.side=vt,Ie.needsUpdate=!0,De=!0}}De===!0&&(Ye.updateMultisampleRenderTarget(me),Ye.updateRenderTargetMipmap(me))}R.setRenderTarget(ge,Te,Oe),R.setClearColor(Z,ve),ut!==void 0&&(W.viewport=ut),R.toneMapping=$e}function Do(M,O,$){let W=O.isScene===!0?O.overrideMaterial:null;for(let q=0,me=M.length;q<me;q++){let Pe=M[q],{object:ge,geometry:Te,group:Oe}=Pe,$e=Pe.material;$e.allowOverride===!0&&W!==null&&($e=W),ge.layers.test($.layers)&&Od(ge,O,$,Te,$e,Oe)}}function Od(M,O,$,W,q,me){F!==null&&q.isNodeMaterial&&F.setObject(M,q),M.onBeforeRender(R,O,$,W,q,me),M.modelViewMatrix.multiplyMatrices($.matrixWorldInverse,M.matrixWorld),M.normalMatrix.getNormalMatrix(M.modelViewMatrix),q.onBeforeRender(R,O,$,W,M,me),q.transparent===!0&&q.side===_n&&q.forceSinglePass===!1?(q.side=Gt,q.needsUpdate=!0,R.renderBufferDirect($,O,W,q,M,me),q.side=is,q.needsUpdate=!0,R.renderBufferDirect($,O,W,q,M,me),q.side=_n):R.renderBufferDirect($,O,W,q,M,me),M.onAfterRender(R,O,$,W,q,me)}function Bd(M){let O=0;for(let $ of M)$.texture!==null&&O++;return O}function Kr(M,O,$){O.isScene!==!0&&(O=rt);let W=Ve.get(M),q=y.state.lights,me=y.state.shadowsArray,Pe=q.state.version,ge=Q.getParameters(M,q.state,me,O,$,y.state.lightProbeGridArray),Te=Q.getProgramCacheKey(ge),Oe=W.programs;W.environment=M.isMeshStandardMaterial||M.isMeshLambertMaterial||M.isMeshPhongMaterial?O.environment:null,W.fog=O.fog;let $e=M.isMeshStandardMaterial||M.isMeshLambertMaterial&&!M.envMap||M.isMeshPhongMaterial&&!M.envMap;W.envMap=A.get(M.envMap||W.environment,$e),W.envMapRotation=W.environment!==null&&M.envMap===null?O.environmentRotation:M.envMapRotation,Oe===void 0&&(M.addEventListener("dispose",tt),Oe=new Map,W.programs=Oe,W.programVariants=new Map);let ut=Oe.get(Te);if(ut!==void 0){if(W.currentProgram===ut&&W.lightsStateVersion===Pe)return zd(M,ge),ut}else ge.uniforms=Q.getUniforms(M),F!==null&&M.isNodeMaterial&&F.build(M,$,ge),M.onBeforeCompile(ge,R),ut=Q.acquireProgram(ge,Te),Oe.set(Te,ut),W.uniforms=ge.uniforms;let De=W.uniforms;return(!M.isShaderMaterial&&!M.isRawShaderMaterial||M.clipping===!0)&&(De.clippingPlanes=j.uniform),zd(M,ge),W.needsLights=f0(M),W.lightsStateVersion=Pe,W.needsLights&&(De.ambientLightColor.value=q.state.ambient,De.sunLights.value=q.state.sun,De.sunLightShadows.value=q.state.sunShadow,De.directionalLights.value=q.state.directional,De.directionalLightShadows.value=q.state.directionalShadow,De.spotLights.value=q.state.spot,De.spotLightShadows.value=q.state.spotShadow,De.rectAreaLights.value=q.state.rectArea,De.ltc_1.value=q.state.rectAreaLTC1,De.ltc_2.value=q.state.rectAreaLTC2,De.pointLights.value=q.state.point,De.pointLightShadows.value=q.state.pointShadow,De.hemisphereLights.value=q.state.hemi,De.sunShadowMatrix.value=q.state.sunShadowMatrix,De.sunShadowCascade.value=q.state.sunShadowCascade,De.directionalShadowMatrix.value=q.state.directionalShadowMatrix,De.spotLightMatrix.value=q.state.spotLightMatrix,De.spotLightMap.value=q.state.spotLightMap,De.pointShadowMatrix.value=q.state.pointShadowMatrix),W.numLightProbeGrids=Bd(y.state.lightProbeGridArray),W.currentProgram=ut,W.uniformsList=null,ut}function h0(M,O,$,W,q){let me=Ve.get(M),Pe=me.currentProgram.id+","+W+","+q,ge=me.programVariants.get(Pe);return ge===void 0?(ge=Kr(M,O,$),me.programVariants.set(Pe,ge)):(me.currentProgram=ge,me.uniformsList=null,me.outputColorSpace=W,me.toneMapping=q),ge}function kd(M){if(M.uniformsList===null){let O=M.currentProgram.getUniforms();M.uniformsList=Ir.seqWithValue(O.seq,M.uniforms)}return M.uniformsList}function zd(M,O){let $=Ve.get(M);$.outputColorSpace=O.outputColorSpace,$.batching=O.batching,$.batchingColor=O.batchingColor,$.instancing=O.instancing,$.instancingColor=O.instancingColor,$.instancingMorph=O.instancingMorph,$.skinning=O.skinning,$.morphTargets=O.morphTargets,$.morphNormals=O.morphNormals,$.morphColors=O.morphColors,$.morphTargetsCount=O.morphTargetsCount,$.numClippingPlanes=O.numClippingPlanes,$.numIntersection=O.numClipIntersection,$.vertexAlphas=O.vertexAlphas,$.vertexTangents=O.vertexTangents,$.toneMapping=O.toneMapping}function u0(M,O,$,W,q){O.isScene!==!0&&(O=rt),Ye.resetTextureUnits();let me=O.fog,Pe=W.isMeshStandardMaterial||W.isMeshLambertMaterial||W.isMeshPhongMaterial?O.environment:null,ge=X===null?R.outputColorSpace:X.isXRRenderTarget===!0?X.texture.colorSpace:lt.workingColorSpace,Te=W.isMeshStandardMaterial||W.isMeshLambertMaterial&&!W.envMap||W.isMeshPhongMaterial&&!W.envMap,Oe=A.get(W.envMap||Pe,Te),$e=W.vertexColors===!0&&!!$.attributes.color&&$.attributes.color.itemSize===4,ut=!!$.attributes.tangent&&(!!W.normalMap||W.anisotropy>0),De=!!$.morphAttributes.position,ot=!!$.morphAttributes.normal,Ft=!!$.morphAttributes.color,wt=di;W.toneMapped&&(X===null||X.isXRRenderTarget===!0)&&(wt=R.toneMapping);let Mt=$.morphAttributes.position||$.morphAttributes.normal||$.morphAttributes.color,en=Mt!==void 0?Mt.length:0,Ie=Ve.get(W),pn=y.state.lights;if(le===!0&&(Ae===!0||M!==Y)){let Rt=M===Y&&W.id===H;j.setState(W,M,Rt)}let vt=!1,gs=!1;W.version===Ie.__version?Ie.needsLights&&Ie.lightsStateVersion!==pn.state.version||q.isBatchedMesh&&Ie.batching===!1||!q.isBatchedMesh&&Ie.batching===!0||q.isBatchedMesh&&Ie.batchingColor===!0&&q._colorsTexture===null||q.isBatchedMesh&&Ie.batchingColor===!1&&q._colorsTexture!==null||q.isInstancedMesh&&Ie.instancing===!1||!q.isInstancedMesh&&Ie.instancing===!0||q.isSkinnedMesh&&Ie.skinning===!1||!q.isSkinnedMesh&&Ie.skinning===!0||q.isInstancedMesh&&Ie.instancingColor===!0&&q.instanceColor===null||q.isInstancedMesh&&Ie.instancingColor===!1&&q.instanceColor!==null||q.isInstancedMesh&&Ie.instancingMorph===!0&&q.morphTexture===null||q.isInstancedMesh&&Ie.instancingMorph===!1&&q.morphTexture!==null||Ie.envMap!==Oe||W.fog===!0&&Ie.fog!==me||Ie.numClippingPlanes!==void 0&&(Ie.numClippingPlanes!==j.numPlanes||Ie.numIntersection!==j.numIntersection)||Ie.vertexAlphas!==$e||Ie.vertexTangents!==ut||Ie.morphTargets!==De||Ie.morphNormals!==ot||Ie.morphColors!==Ft||Ie.morphTargetsCount!==en||Ie.numLightProbeGrids!==Bd(y.state.lightProbeGridArray)?vt=!0:(Ie.outputColorSpace!==ge||Ie.toneMapping!==wt)&&(gs=!0):(vt=!0,Ie.__version=W.version);let tn=Ie.currentProgram;(vt===!0||gs===!0)&&(tn=gs===!0?h0(W,O,q,ge,wt):Kr(W,O,q),F&&W.isNodeMaterial&&F.onUpdateProgram(W,tn,Ie));let No=!1,Xi=!1,xs=!1,gt=tn.getUniforms(),Kt=Ie.uniforms;if(ce.useProgram(tn.program)&&(No=!0,Xi=!0,xs=!0),W.id!==H&&(H=W.id,Xi=!0),No||Y!==M){ce.buffers.depth.getReversed()&&M.reversedDepth!==!0&&(M._reversedDepth=!0,M.updateProjectionMatrix()),gt.setValue(B,"projectionMatrix",M.projectionMatrix),gt.setValue(B,"viewMatrix",M.matrixWorldInverse);let qt=gt.map.cameraPosition;qt!==void 0&&qt.setValue(B,Je.setFromMatrixPosition(M.matrixWorld)),bt.logarithmicDepthBuffer&&gt.setValue(B,"logDepthBufFC",2/(Math.log(M.far+1)/Math.LN2)),(W.isMeshPhongMaterial||W.isMeshToonMaterial||W.isMeshLambertMaterial||W.isMeshBasicMaterial||W.isMeshStandardMaterial||W.isShaderMaterial)&&gt.setValue(B,"isOrthographic",M.isOrthographicCamera===!0),Y!==M&&(Y=M,Xi=!0,xs=!0)}if(Ie.needsLights&&(pn.state.sunShadowMap.length>0&&gt.setValue(B,"sunShadowMap",pn.state.sunShadowMap,Ye),pn.state.directionalShadowMap.length>0&&gt.setValue(B,"directionalShadowMap",pn.state.directionalShadowMap,Ye),pn.state.spotShadowMap.length>0&&gt.setValue(B,"spotShadowMap",pn.state.spotShadowMap,Ye),pn.state.pointShadowMap.length>0&&gt.setValue(B,"pointShadowMap",pn.state.pointShadowMap,Ye)),q.isSkinnedMesh){gt.setOptional(B,q,"bindMatrix"),gt.setOptional(B,q,"bindMatrixInverse");let Rt=q.skeleton;Rt&&(Rt.boneTexture===null&&Rt.computeBoneTexture(),gt.setValue(B,"boneTexture",Rt.boneTexture,Ye))}q.isBatchedMesh&&(gt.setOptional(B,q,"batchingTexture"),gt.setValue(B,"batchingTexture",q._matricesTexture,Ye),gt.setOptional(B,q,"batchingIdTexture"),gt.setValue(B,"batchingIdTexture",q._indirectTexture,Ye),gt.setOptional(B,q,"batchingColorTexture"),q._colorsTexture!==null&&gt.setValue(B,"batchingColorTexture",q._colorsTexture,Ye));let $n=$.morphAttributes;if(($n.position!==void 0||$n.normal!==void 0||$n.color!==void 0)&&I.update(q,$,tn),(Xi||Ie.receiveShadow!==q.receiveShadow)&&(Ie.receiveShadow=q.receiveShadow,gt.setValue(B,"receiveShadow",q.receiveShadow)),(W.isMeshStandardMaterial||W.isMeshLambertMaterial||W.isMeshPhongMaterial)&&W.envMap===null&&O.environment!==null&&(Kt.envMapIntensity.value=O.environmentIntensity),Kt.dfgLUT!==void 0&&(Kt.dfgLUT.value=Ub()),Xi){if(gt.setValue(B,"toneMappingExposure",R.toneMappingExposure),Ie.needsLights&&d0(Kt,xs),me&&W.fog===!0&&he.refreshFogUniforms(Kt,me),he.refreshMaterialUniforms(Kt,W,ye,Be,y.state.transmissionRenderTarget[M.id]),Ie.needsLights&&Ie.numLightProbeGrids>0){let Rt=S,qt=0;for(let si of y.state.lightProbeGridArray)si.texture!==null&&(Rt.textures[qt]=si.texture,Rt.min[qt]=si.boundingBox.min,Rt.max[qt]=si.boundingBox.max,Rt.resolution[qt]=si.resolution,Rt.intensity[qt]=si.intensity,qt++);for(let si in Rt)Rt[si].length=qt;Kt.probesSH.value=Rt.textures,Kt.probesMin.value=Rt.min,Kt.probesMax.value=Rt.max,Kt.probesResolution.value=Rt.resolution,Kt.probesIntensity.value=Rt.intensity}Ir.upload(B,kd(Ie),Kt,Ye)}if(W.isShaderMaterial&&W.uniformsNeedUpdate===!0&&(Ir.upload(B,kd(Ie),Kt,Ye),W.uniformsNeedUpdate=!1),W.isSpriteMaterial&&gt.setValue(B,"center",q.center),gt.setValue(B,"modelViewMatrix",q.modelViewMatrix),gt.setValue(B,"normalMatrix",q.normalMatrix),gt.setValue(B,"modelMatrix",q.matrixWorld),W.uniformsGroups!==void 0){let Rt=W.uniformsGroups;for(let qt=0,si=Rt.length;qt<si;qt++){let Gd=Rt[qt];be.update(Gd,tn),be.bind(Gd,tn)}}return tn}function d0(M,O){M.ambientLightColor.needsUpdate=O,M.sunLights.needsUpdate=O,M.sunLightShadows.needsUpdate=O,M.directionalLights.needsUpdate=O,M.directionalLightShadows.needsUpdate=O,M.pointLights.needsUpdate=O,M.pointLightShadows.needsUpdate=O,M.spotLights.needsUpdate=O,M.spotLightShadows.needsUpdate=O,M.rectAreaLights.needsUpdate=O,M.hemisphereLights.needsUpdate=O}function f0(M){return M.isMeshLambertMaterial||M.isMeshToonMaterial||M.isMeshPhongMaterial||M.isMeshStandardMaterial||M.isShadowMaterial||M.isShaderMaterial&&M.lights===!0}this.getActiveCubeFace=function(){return z},this.getActiveMipmapLevel=function(){return U},this.getRenderTarget=function(){return X},this.setRenderTargetTextures=function(M,O,$){let W=Ve.get(M);W.__autoAllocateDepthBuffer=M.resolveDepthBuffer===!1,W.__autoAllocateDepthBuffer===!1&&(W.__useRenderToTexture=!1),Ve.get(M.texture).__webglTexture=O,Ve.get(M.depthTexture).__webglTexture=W.__autoAllocateDepthBuffer?void 0:$,W.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(M,O){let $=Ve.get(M);$.__webglFramebuffer=O,$.__useDefaultFramebuffer=O===void 0},this.setRenderTarget=function(M,O=0,$=0){X=M,z=O,U=$;let W=null,q=!1,me=!1;if(M){let ge=Ve.get(M);if(ge.__useDefaultFramebuffer!==void 0){ce.bindFramebuffer(B.FRAMEBUFFER,ge.__webglFramebuffer),re.copy(M.viewport),Ee.copy(M.scissor),qe=M.scissorTest,ce.viewport(re),ce.scissor(Ee),ce.setScissorTest(qe),H=-1;return}else if(ge.__webglFramebuffer===void 0)Ye.setupRenderTarget(M);else if(ge.__hasExternalTextures)Ye.rebindTextures(M,Ve.get(M.texture).__webglTexture,Ve.get(M.depthTexture).__webglTexture);else if(M.depthBuffer){let $e=M.depthTexture;if(ge.__boundDepthTexture!==$e){if($e!==null&&Ve.has($e)&&(M.width!==$e.image.width||M.height!==$e.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Ye.setupDepthRenderbuffer(M)}}let Te=M.texture;(Te.isData3DTexture||Te.isDataArrayTexture||Te.isCompressedArrayTexture)&&(me=!0);let Oe=Ve.get(M).__webglFramebuffer;M.isWebGLCubeRenderTarget?(Array.isArray(Oe[O])?W=Oe[O][$]:W=Oe[O],q=!0):M.samples>0&&Ye.useMultisampledRTT(M)===!1?W=Ve.get(M).__webglMultisampledFramebuffer:Array.isArray(Oe)?W=Oe[$]:W=Oe,re.copy(M.viewport),Ee.copy(M.scissor),qe=M.scissorTest}else re.copy(Ge).multiplyScalar(ye).round(),Ee.copy(it).multiplyScalar(ye).round(),qe=pt;if($!==0&&(W=P),ce.bindFramebuffer(B.FRAMEBUFFER,W)&&ce.drawBuffers(M,W),ce.viewport(re),ce.scissor(Ee),ce.setScissorTest(qe),q){let ge=Ve.get(M.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_CUBE_MAP_POSITIVE_X+O,ge.__webglTexture,$)}else if(me){let ge=O;for(let Te=0;Te<M.textures.length;Te++){let Oe=Ve.get(M.textures[Te]);B.framebufferTextureLayer(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0+Te,Oe.__webglTexture,$,ge)}}else if(M!==null&&$!==0){let ge=Ve.get(M.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,ge.__webglTexture,$)}H=-1};function Hd(M){let O=Ve.get(M);return(O.__readFormat!==M.format||O.__readType!==M.type)&&(O.__readFormat=M.format,O.__readType=M.type,O.__formatReadable=bt.textureFormatReadable(M.format),O.__typeReadable=bt.textureTypeReadable(M.type)),O}this.readRenderTargetPixels=function(M,O,$,W,q,me,Pe,ge=0){if(!(M&&M.isWebGLRenderTarget)){We("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Te=Ve.get(M).__webglFramebuffer;if(M.isWebGLCubeRenderTarget&&Pe!==void 0&&(Te=Te[Pe]),Array.isArray(Te)&&(Te=Te[0]),Te){let Oe=ce.getBoundFramebuffer(B.READ_FRAMEBUFFER);ce.bindFramebuffer(B.READ_FRAMEBUFFER,Te);try{let $e=M.textures[ge],ut=$e.format,De=$e.type;M.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+ge);let ot=Hd($e);if(ot.__formatReadable===!1){We("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(ot.__typeReadable===!1){We("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}O>=0&&O<=M.width-W&&$>=0&&$<=M.height-q&&B.readPixels(O,$,W,q,ae.convert(ut),ae.convert(De),me)}finally{ce.bindFramebuffer(B.READ_FRAMEBUFFER,Oe)}}},this.readRenderTargetPixelsAsync=async function(M,O,$,W,q,me,Pe,ge=0){if(!(M&&M.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Te=Ve.get(M).__webglFramebuffer;if(M.isWebGLCubeRenderTarget&&Pe!==void 0&&(Te=Te[Pe]),Array.isArray(Te)&&(Te=Te[0]),Te)if(O>=0&&O<=M.width-W&&$>=0&&$<=M.height-q){let Oe=ce.getBoundFramebuffer(B.READ_FRAMEBUFFER);ce.bindFramebuffer(B.READ_FRAMEBUFFER,Te);let $e=M.textures[ge],ut=$e.format,De=$e.type;M.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+ge);let ot=Hd($e);if(ot.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(ot.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Ft=B.createBuffer();B.bindBuffer(B.PIXEL_PACK_BUFFER,Ft),B.bufferData(B.PIXEL_PACK_BUFFER,me.byteLength,B.STREAM_READ),B.readPixels(O,$,W,q,ae.convert(ut),ae.convert(De),0),B.bindBuffer(B.PIXEL_PACK_BUFFER,null),ce.bindFramebuffer(B.READ_FRAMEBUFFER,Oe);let wt=B.fenceSync(B.SYNC_GPU_COMMANDS_COMPLETE,0);return B.flush(),await hp(B,wt,4),B.bindBuffer(B.PIXEL_PACK_BUFFER,Ft),B.getBufferSubData(B.PIXEL_PACK_BUFFER,0,me),B.bindBuffer(B.PIXEL_PACK_BUFFER,null),B.deleteBuffer(Ft),B.deleteSync(wt),me}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(M,O=null,$=0){let W=Math.pow(2,-$),q=Math.floor(M.image.width*W),me=Math.floor(M.image.height*W),Pe=O!==null?O.x:0,ge=O!==null?O.y:0;Ye.setTexture2D(M,0),ce.activeTexture(B.TEXTURE0),B.copyTexSubImage2D(B.TEXTURE_2D,$,0,0,Pe,ge,q,me),ce.unbindTexture()},this.copyTextureToTexture=function(M,O,$=null,W=null,q=0,me=0){let Pe,ge,Te,Oe,$e,ut,De,ot,Ft,wt=M.isCompressedTexture?M.mipmaps[me]:M.image;if($!==null)Pe=$.max.x-$.min.x,ge=$.max.y-$.min.y,Te=$.isBox3?$.max.z-$.min.z:1,Oe=$.min.x,$e=$.min.y,ut=$.isBox3?$.min.z:0;else{let gt=Math.pow(2,-q);Pe=Math.floor(M.width*gt),ge=Math.floor(M.height*gt),M.isDataArrayTexture?Te=wt.depth:M.isData3DTexture?Te=Math.floor(wt.depth*gt):Te=1,Oe=0,$e=0,ut=0}W!==null?(De=W.x,ot=W.y,Ft=W.z):(De=0,ot=0,Ft=0);let Mt=ae.convert(O.format),en=ae.convert(O.type),Ie;O.isData3DTexture?(Ye.setTexture3D(O,0),Ie=B.TEXTURE_3D):O.isDataArrayTexture||O.isCompressedArrayTexture?(Ye.setTexture2DArray(O,0),Ie=B.TEXTURE_2D_ARRAY):(Ye.setTexture2D(O,0),Ie=B.TEXTURE_2D),ce.activeTexture(B.TEXTURE0),ce.pixelStorei(B.UNPACK_FLIP_Y_WEBGL,O.flipY),ce.pixelStorei(B.UNPACK_PREMULTIPLY_ALPHA_WEBGL,O.premultiplyAlpha),ce.pixelStorei(B.UNPACK_ALIGNMENT,O.unpackAlignment);let pn=ce.getParameter(B.UNPACK_ROW_LENGTH),vt=ce.getParameter(B.UNPACK_IMAGE_HEIGHT),gs=ce.getParameter(B.UNPACK_SKIP_PIXELS),tn=ce.getParameter(B.UNPACK_SKIP_ROWS),No=ce.getParameter(B.UNPACK_SKIP_IMAGES);ce.pixelStorei(B.UNPACK_ROW_LENGTH,wt.width),ce.pixelStorei(B.UNPACK_IMAGE_HEIGHT,wt.height),ce.pixelStorei(B.UNPACK_SKIP_PIXELS,Oe),ce.pixelStorei(B.UNPACK_SKIP_ROWS,$e),ce.pixelStorei(B.UNPACK_SKIP_IMAGES,ut);let Xi=M.isDataArrayTexture||M.isData3DTexture,xs=O.isDataArrayTexture||O.isData3DTexture;if(M.isDepthTexture){let gt=Ve.get(M),Kt=Ve.get(O),$n=Ve.get(gt.__renderTarget),Rt=Ve.get(Kt.__renderTarget);ce.bindFramebuffer(B.READ_FRAMEBUFFER,$n.__webglFramebuffer),ce.bindFramebuffer(B.DRAW_FRAMEBUFFER,Rt.__webglFramebuffer);for(let qt=0;qt<Te;qt++)Xi&&(B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,Ve.get(M).__webglTexture,q,ut+qt),B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,Ve.get(O).__webglTexture,me,Ft+qt)),B.blitFramebuffer(Oe,$e,Oe+Pe,$e+ge,De,ot,De+Pe,ot+ge,B.DEPTH_BUFFER_BIT,B.NEAREST);ce.bindFramebuffer(B.READ_FRAMEBUFFER,null),ce.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else if(q!==0||M.isRenderTargetTexture||Ve.has(M)){let gt=Ve.get(M),Kt=Ve.get(O);ce.bindFramebuffer(B.READ_FRAMEBUFFER,k),ce.bindFramebuffer(B.DRAW_FRAMEBUFFER,L);for(let $n=0;$n<Te;$n++)Xi?B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,gt.__webglTexture,q,ut+$n):B.framebufferTexture2D(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,gt.__webglTexture,q),xs?B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,Kt.__webglTexture,me,Ft+$n):B.framebufferTexture2D(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,Kt.__webglTexture,me),q!==0?B.blitFramebuffer(Oe,$e,Oe+Pe,$e+ge,De,ot,De+Pe,ot+ge,B.COLOR_BUFFER_BIT,B.NEAREST):xs?B.copyTexSubImage3D(Ie,me,De,ot,Ft+$n,Oe,$e,Pe,ge):B.copyTexSubImage2D(Ie,me,De,ot,Oe,$e,Pe,ge);ce.bindFramebuffer(B.READ_FRAMEBUFFER,null),ce.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else xs?M.isDataTexture||M.isData3DTexture?B.texSubImage3D(Ie,me,De,ot,Ft,Pe,ge,Te,Mt,en,wt.data):O.isCompressedArrayTexture?B.compressedTexSubImage3D(Ie,me,De,ot,Ft,wt.width,wt.height,Te,Mt,wt.data):B.texSubImage3D(Ie,me,De,ot,Ft,Pe,ge,Te,Mt,en,wt):M.isDataTexture?B.texSubImage2D(B.TEXTURE_2D,me,De,ot,Pe,ge,Mt,en,wt.data):M.isCompressedTexture?B.compressedTexSubImage2D(B.TEXTURE_2D,me,De,ot,wt.width,wt.height,Mt,wt.data):B.texSubImage2D(B.TEXTURE_2D,me,De,ot,Pe,ge,Mt,en,wt);ce.pixelStorei(B.UNPACK_ROW_LENGTH,pn),ce.pixelStorei(B.UNPACK_IMAGE_HEIGHT,vt),ce.pixelStorei(B.UNPACK_SKIP_PIXELS,gs),ce.pixelStorei(B.UNPACK_SKIP_ROWS,tn),ce.pixelStorei(B.UNPACK_SKIP_IMAGES,No),me===0&&O.generateMipmaps===!0&&O.mipmapsAutoUpdate===!0&&B.generateMipmap(Ie),ce.unbindTexture()},this.initRenderTarget=function(M){Ve.get(M).__webglFramebuffer===void 0&&Ye.setupRenderTarget(M)},this.initTexture=function(M){M.isCubeTexture?Ye.setTextureCube(M,0):M.isData3DTexture?Ye.setTexture3D(M,0):M.isDataArrayTexture||M.isCompressedArrayTexture?Ye.setTexture2DArray(M,0):Ye.setTexture2D(M,0),ce.unbindTexture()},this.resetState=function(){z=0,U=0,X=null,ce.reset(),_e.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return kn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=lt._getDrawingBufferColorSpace(e),t.unpackColorSpace=lt._getUnpackColorSpace()}};var Ur={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};var Nn=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},Fb=new Cs(-1,1,1,-1,0,1),Yu=class extends Nt{constructor(){super(),this.setAttribute("position",new ct([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new ct([0,2,0,0,2,0],2))}},Ob=new Yu,as=class{constructor(e){this._mesh=new Ue(Ob,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,Fb)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};var Fc=class extends Nn{constructor(e,t="tDiffuse"){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof Ht?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=Di.clone(e.uniforms),this.material=new Ht({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new as(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var lo=class extends Nn{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let s=e.getContext(),r=e.state;r.buffers.color.setMask(!1),r.buffers.depth.setMask(!1),r.buffers.color.setLocked(!0),r.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),r.buffers.stencil.setTest(!0),r.buffers.stencil.setOp(s.REPLACE,s.REPLACE,s.REPLACE),r.buffers.stencil.setFunc(s.ALWAYS,a,4294967295),r.buffers.stencil.setClear(o),r.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),r.buffers.color.setLocked(!1),r.buffers.depth.setLocked(!1),r.buffers.color.setMask(!0),r.buffers.depth.setMask(!0),r.buffers.stencil.setLocked(!1),r.buffers.stencil.setFunc(s.EQUAL,1,4294967295),r.buffers.stencil.setOp(s.KEEP,s.KEEP,s.KEEP),r.buffers.stencil.setLocked(!0)}},Oc=class extends Nn{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}};var Bc=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let n=e.getSize(new te);this._width=n.width,this._height=n.height,t=new Ot(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:Yt}),t.texture.name="EffectComposer.rt1"}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new Fc(Ur),this.copyPass.material.blending=Pi,this.timer=new Oa}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let s=0,r=this.passes.length;s<r;s++){let a=this.passes[s];if(a.enabled!==!1){if(a.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(s),a.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),a.needsSwap){if(n){let o=this.renderer.getContext(),l=this.renderer.state.buffers.stencil;l.setFunc(o.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),l.setFunc(o.EQUAL,1,4294967295)}this.swapBuffers()}lo!==void 0&&(a instanceof lo?n=!0:a instanceof Oc&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new te);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,s=this._height*this._pixelRatio;this.renderTarget1.setSize(n,s),this.renderTarget2.setSize(n,s);for(let r=0;r<this.passes.length;r++)this.passes[r].setSize(n,s)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var kc=class extends Nn{constructor(e,t,n=null,s=null,r=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=s,this.clearAlpha=r,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new Se}render(e,t,n){let s=e.autoClear;e.autoClear=!1;let r,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(r=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(r),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=s}};var Qp={name:"LuminosityHighPassShader",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new Se(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = clamp( texture2D( tDiffuse, vUv ), 0.0, 65504.0 ); // clamp to the half float range to prevent NaN, negative and infinite values from propagating

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};var Fr=class i extends Nn{constructor(e,t=1,n,s){super(),this.strength=t,this.radius=n,this.threshold=s,this.resolution=e!==void 0?new te(e.x,e.y):new te(256,256),this.clearColor=new Se(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new Ot(r,a,{type:Yt,depthBuffer:!1}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let h=0;h<this.nMips;h++){let d=new Ot(r,a,{type:Yt,depthBuffer:!1});d.texture.name="UnrealBloomPass.h"+h,d.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(d);let u=new Ot(r,a,{type:Yt,depthBuffer:!1});u.texture.name="UnrealBloomPass.v"+h,u.texture.generateMipmaps=!1,this.renderTargetsVertical.push(u),r=Math.round(r/2),a=Math.round(a/2)}let o=Qp;this.highPassUniforms=Di.clone(o.uniforms),this.highPassUniforms.luminosityThreshold.value=s,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new Ht({uniforms:this.highPassUniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader}),this.separableBlurMaterials=[];let l=[6,10,14,18,22];r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let h=0;h<this.nMips;h++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(l[h])),this.separableBlurMaterials[h].uniforms.invSize.value=new te(1/r,1/a),r=Math.round(r/2),a=Math.round(a/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new D(1,1,1),new D(1,1,1),new D(1,1,1),new D(1,1,1),new D(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=Di.clone(Ur.uniforms),this.blendMaterial=new Ht({uniforms:this.copyUniforms,vertexShader:Ur.vertexShader,fragmentShader:Ur.fragmentShader,premultipliedAlpha:!0,blending:za,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new Se,this._oldClearAlpha=1,this._basic=new Qt,this._fsQuad=new as(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.materialHighPassFilter.dispose(),this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let n=Math.round(e/2),s=Math.round(t/2);this.renderTargetBright.setSize(n,s);for(let r=0;r<this.nMips;r++)this.renderTargetsHorizontal[r].setSize(n,s),this.renderTargetsVertical[r].setSize(n,s),this.separableBlurMaterials[r].uniforms.invSize.value=new te(1/n,1/s),n=Math.round(n/2),s=Math.round(s/2)}render(e,t,n,s,r){e.getClearColor(this._oldClearColor),this._oldClearAlpha=e.getClearAlpha();let a=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),r&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=n.texture,e.setRenderTarget(null),e.clear(),this._fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=n.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this._fsQuad.render(e);let o=this.renderTargetBright;for(let l=0;l<this.nMips;l++)this._fsQuad.material=this.separableBlurMaterials[l],this.separableBlurMaterials[l].uniforms.colorTexture.value=o.texture,this.separableBlurMaterials[l].uniforms.direction.value=i.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[l]),e.clear(),this._fsQuad.render(e),this.separableBlurMaterials[l].uniforms.colorTexture.value=this.renderTargetsHorizontal[l].texture,this.separableBlurMaterials[l].uniforms.direction.value=i.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[l]),e.clear(),this._fsQuad.render(e),o=this.renderTargetsVertical[l];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this._fsQuad.render(e),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,r&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(n),this._fsQuad.render(e)),e.setClearColor(this._oldClearColor,this._oldClearAlpha),e.autoClear=a}_getSeparableBlurMaterial(e){let t=[],n=e/3;for(let a=0;a<e;a++)t.push(.39894*Math.exp(-.5*a*a/(n*n))/n);let s=[],r=[];for(let a=1;a<e;a+=2){let o=t[a],l=a+1<e?t[a+1]:0,c=o+l;s.push((a*o+(a+1)*l)/c),r.push(c)}return new Ht({defines:{KERNEL_PAIRS:s.length},uniforms:{colorTexture:{value:null},invSize:{value:new te(.5,.5)},direction:{value:new te(.5,.5)},centerWeight:{value:t[0]},gaussianOffsets:{value:s},gaussianWeights:{value:r}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float centerWeight;
				uniform float gaussianOffsets[KERNEL_PAIRS];
				uniform float gaussianWeights[KERNEL_PAIRS];

				void main() {

					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * centerWeight;

					for ( int i = 0; i < KERNEL_PAIRS; i ++ ) {

						vec2 uvOffset = direction * invSize * gaussianOffsets[ i ];
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * gaussianWeights[ i ];

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(e){return new Ht({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}};Fr.BlurDirectionX=new te(1,0);Fr.BlurDirectionY=new te(0,1);var co={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};var zc=class extends Nn{constructor(){super(),this.isOutputPass=!0,this.uniforms=Di.clone(co.uniforms),this.material=new Sr({name:co.name,uniforms:this.uniforms,vertexShader:co.vertexShader,fragmentShader:co.fragmentShader}),this._fsQuad=new as(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},lt.getTransfer(this._outputColorSpace)===_t&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===Ha?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===Ga?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===Va?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===Wa?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===qa?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===$a?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===Xa&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var Hc=class extends Ss{constructor(){super(),this.name="RoomEnvironment",this.position.y=-3.5;let e=new on;e.deleteAttribute("uv");let t=new Et({side:Gt}),n=new Et,s=new Rs(16777215,900,28,2);s.position.set(.418,16.199,.3),this.add(s);let r=new Ue(e,t);r.position.set(-.757,13.219,.717),r.scale.set(31.713,28.305,28.591),this.add(r);let a=new Ki(e,n,6),o=new an;o.position.set(-10.906,2.009,1.846),o.rotation.set(0,-.195,0),o.scale.set(2.328,7.905,4.651),o.updateMatrix(),a.setMatrixAt(0,o.matrix),o.position.set(-5.607,-.754,-.758),o.rotation.set(0,.994,0),o.scale.set(1.97,1.534,3.955),o.updateMatrix(),a.setMatrixAt(1,o.matrix),o.position.set(6.167,.857,7.803),o.rotation.set(0,.561,0),o.scale.set(3.927,6.285,3.687),o.updateMatrix(),a.setMatrixAt(2,o.matrix),o.position.set(-2.017,.018,6.124),o.rotation.set(0,.333,0),o.scale.set(2.002,4.566,2.064),o.updateMatrix(),a.setMatrixAt(3,o.matrix),o.position.set(2.291,-.756,-2.621),o.rotation.set(0,-.286,0),o.scale.set(1.546,1.552,1.496),o.updateMatrix(),a.setMatrixAt(4,o.matrix),o.position.set(-2.193,-.369,-5.547),o.rotation.set(0,.516,0),o.scale.set(3.875,3.487,2.986),o.updateMatrix(),a.setMatrixAt(5,o.matrix),this.add(a);let l=new Ue(e,Or(50));l.position.set(-16.116,14.37,8.208),l.scale.set(.1,2.428,2.739),this.add(l);let c=new Ue(e,Or(50));c.position.set(-16.109,18.021,-8.207),c.scale.set(.1,2.425,2.751),this.add(c);let h=new Ue(e,Or(17));h.position.set(14.904,12.198,-1.832),h.scale.set(.15,4.265,6.331),this.add(h);let d=new Ue(e,Or(43));d.position.set(-.462,8.89,14.52),d.scale.set(4.38,5.441,.088),this.add(d);let u=new Ue(e,Or(20));u.position.set(3.235,11.486,-12.541),u.scale.set(2.5,2,.1),this.add(u);let f=new Ue(e,Or(100));f.position.set(0,20,0),f.scale.set(1,.1,1),this.add(f)}dispose(){super.dispose();let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function Or(i){return new Ia({color:0,emissive:16777215,emissiveIntensity:i})}var Bb="vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;";for(let i of["standard","physical"])Dn[i].fragmentShader=Dn[i].fragmentShader.replace(Bb,`vec3 litPart = totalDiffuse + totalSpecular; float litMax = max(litPart.r, max(litPart.g, litPart.b));
  if (litMax > .55) litPart *= (.55 + .4 * (1. - exp(-(litMax - .55) / .4))) / litMax; vec3 outgoingLight = litPart + totalEmissiveRadiance;`);var kb={none:0,dots:1,waves:2,rays:3,rings:4,grid:5,stars:6,embers:7,bolts:8},Ni=(i,e,t,n)=>i+(e-i)*(1-Math.exp(-t*n)),Gc=class{constructor(e){let t=this.renderer=new Dc({canvas:e,antialias:!1,powerPreference:"high-performance"});t.debug.checkShaderErrors=!1,t.shadowMap.enabled=!0,t.shadowMap.type=Ps,this.scene=new Ss;let n=()=>{let r=new Lr(t);this.scene.environment=r.fromScene(new Hc,.04).texture,r.dispose()};n(),e.addEventListener("webglcontextrestored",n),this.camera=new rn(38,1,.5,90),this.hemi=new Da("#ffffff","#998877",.9),this.sun=new Fa("#ffffff",2.2),this.sun.position.set(-5.5,11,9),this.sun.castShadow=!0,Object.assign(this.sun.shadow.camera,{left:-11,right:11,top:9,bottom:-8,near:1,far:34}),this.sun.shadow.mapSize.set(1024,1024),this.sun.shadow.bias=-6e-4,this.sun.shadow.normalBias=.03,this.sun.shadow.radius=4,this.flashes=[0,1,2].map(()=>{let r=new Rs("#ffffff",0,14,1.6);return this.scene.add(r),r}),this.scene.add(this.hemi,this.sun);let s=new Ue(new Sn(80,60),this.shadowMat=new Pa({opacity:.38}));s.rotation.x=-Math.PI/2,s.receiveShadow=!0,s.renderOrder=-5,this.scene.add(s),this.room=this.makeRoom(),this.scene.add(this.room),this.target=new Ot(1,1,{type:Yt,samples:4}),this.composer=new Bc(t,this.target),this.composer.addPass(new kc(this.scene,this.camera)),this.bloom=new Fr(new te(256,256),.55,.5,1),this.composer.addPass(this.bloom),this.composer.addPass(new zc),this.heat=0,this.heatGoal=0,this.dark=0,this.darkGoal=0,this.time=0,this.shake=0,this.kick=new D,this.punch=0,this.slow=0,this.slowScale=1,this.calm=!1,this.inset={left:0,right:0,top:0,bottom:0},this.insetNow={left:0,right:0,top:0,bottom:0},this.deck=0,this.deckGoal=0,this.deckCam={y:11.2,z:15.6,ty:.9,tz:3,deep:.45},this.orbit={yaw:0,pitch:0},this.orbitGoal={yaw:0,pitch:0},this.letterColor=new Se,this.accent=new Se,this.core=new Se,this.ink="",this.maxDpr=Math.min(devicePixelRatio||1,2),this.dpr=this.maxDpr,this.slowFrames=0,this.watch=0,addEventListener("resize",()=>this.resize()),this.resize()}makeRoom(){let e=new Ht({depthWrite:!1,depthTest:!1,uniforms:{uInv:{value:new mt},uCam:{value:new D},uBg:{value:new Se},uGlow:{value:new Se},uAccent:{value:new Se},uStorm:{value:1},uTime:{value:0},uHeat:{value:0},uLines:{value:0},uFlash:{value:0},uPattern:{value:0},uDark:{value:0},uAspect:{value:1},uFocus:{value:new te(.5,.6)}},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }",fragmentShader:`
        varying vec2 vUv; uniform mat4 uInv; uniform vec3 uCam, uBg, uGlow, uAccent; uniform vec2 uFocus;
        uniform float uStorm, uTime, uHeat, uLines, uFlash, uDark, uAspect; uniform int uPattern;
        float h1(float n){ return fract(sin(n*127.1)*43758.5453); }
        float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
        void main(){
          vec4 w = uInv * vec4(vUv*2.0-1.0, 1.0, 1.0); vec3 d = normalize(w.xyz/w.w - uCam);
          vec2 q = (vUv - uFocus) * vec2(uAspect, 1.0); float r = length(q);
          float lift = mix(1.0, .06, uDark);
          vec3 col = mix(uGlow, uBg, smoothstep(0.0, .95, r));
          float wallMask = 1.0;
          if (d.y < -0.001) { // floor: same room, a touch deeper, with its own pool of light
            vec3 p = uCam + d * (-uCam.y / d.y); float k = smoothstep(-7.0, -1.0, p.z);
            vec3 f = mix(uGlow, uBg, smoothstep(1.0, 13.0, length(p.xz*vec2(.75,1.15)))) * .93;
            col = mix(col, f, k); wallMask = 1.0 - k;
            if (uPattern == 5) { vec2 g = abs(fract(p.xz*.5 - vec2(0., uTime*(.08+uHeat*.12))) - .5); vec2 fw = fwidth(p.xz*.5)*1.4;
              float l = 1.0 - min(smoothstep(0., fw.x, .5-g.x), smoothstep(0., fw.y, .5-g.y)); col += uAccent * l * .55 * smoothstep(16., 2., length(p.xz)); }
          }
          vec2 px = (vUv-.5)*vec2(uAspect,1.0);
          if (uPattern == 1) { // halftone that swells with heat
            vec2 g = mat2(.8,-.6,.6,.8)*px*46.0; float s = length(fract(g)-.5); float size = (.08+.075*uHeat)*smoothstep(.25,.95,r+.12);
            col = mix(col, uBg*mix(.86,1.35,step(2.6,uHeat)), wallMask*smoothstep(size+.05,size-.03,s)*.75);
          } else if (uPattern == 2) { float y = px.y*9.0 + sin(px.x*5.0+uTime*.7)*.35 + sin(px.x*11.0-uTime*.5)*.15; float l = smoothstep(.12,.0,abs(fract(y)-.5)-.02); col += uGlow*l*.10*wallMask; }
          else if (uPattern == 3) { float a = atan(q.y,q.x)*8.0/3.14159*2.0 + uTime*(.12+uHeat*.12); col = mix(col, uGlow, step(.5,fract(a*.5))*.32*wallMask*smoothstep(.05,.6,r)); }
          else if (uPattern == 4) { float l = smoothstep(.06,.0,abs(fract(r*7.0 - uTime*.08)-.5)-.03); col = mix(col, uGlow, l*.35*wallMask*smoothstep(.1,.5,r)); }
          else if (uPattern == 6) { for (int i=0;i<3;i++){ float s = 26.0+float(i)*22.0; vec2 g = (px+vec2(uTime*.004*float(i+1),0.))*s; vec2 id = floor(g); float n = h2(id+float(i)*7.0);
              if (n>.86) { float tw = .6+.4*sin(uTime*2.0*n+n*40.0); col += vec3(1.0)*tw*smoothstep(.16,.0,length(fract(g)-.5))*wallMask*.9; } } }
          else if (uPattern == 7) { float n = sin(px.x*7.0+uTime*.3)+sin(px.x*13.0-uTime*.5)*.5; float v = smoothstep(.5,-.1, vUv.y-.35-n*.03); col += uAccent*v*.12*(1.0+uHeat)*wallMask; }
          else if (uPattern == 8) { // a storm: drifting cloud, and bolts that strike more often as it heats up
            float c = sin(px.x*4.0+uTime*.15)+sin(px.x*9.0-uTime*.22+px.y*6.0)*.5; col = mix(col, uBg*.62, smoothstep(-.1,.75, px.y+c*.05)*.7*wallMask);
            for (int i=0;i<2;i++) { float fi = float(i), t = uTime*(.38+.13*uHeat)+fi*.5, id = floor(t)+fi*57.0, f = fract(t);
              float y = px.y*7.0+id*3.1, a = floor(y), k = fract(y), y2 = px.y*26.0+id, a2 = floor(y2), k2 = fract(y2);
              float x = (h1(id*1.7)-.5)*uAspect*.95 + (mix(h1(a),h1(a+1.),k)-.5)*.20 + (mix(h1(a2+9.),h1(a2+10.),k2)-.5)*.045;
              float ds = abs(px.x-x), fl = exp(-f*6.0)*uStorm; col += (mix(uAccent, vec3(1.0), .55)*min(.0065/(ds+.0035),1.5) + uGlow*.45*exp(-ds*3.0))*fl*wallMask; }
          }
          if (uLines > .001) { // speed lines
            float a = atan(q.y,q.x); float id = floor(a*34.0); float n = h1(id+floor(uTime*18.0)*13.0); float len = mix(.35,.75,h1(id*3.1));
            float l = step(.62,n)*smoothstep(len,len+.35,r)*(1.0-abs(fract(a*34.0)-.5)*2.0); col = mix(col, uAccent, clamp(l*uLines*1.6,0.,1.)*wallMask);
          }
          col *= lift; col = mix(col, vec3(1.0), uFlash*.35*smoothstep(1.0,.0,r));
          col *= 1.0 - .22*smoothstep(.55,1.2,length((vUv-.5)*vec2(1.25,1.1)));
          gl_FragColor = vec4(min(col, vec3(.98)), 1.0);
        }`}),t=new Ue(new Sn(2,2),e);return t.frustumCulled=!1,t.renderOrder=-10,t}setWorld(e){this.world=e,this.stages=e.stages.map(t=>t.map(n=>new Se(n))),this.accent.set(e.accent),this.core.set(e.core),this.room.material.uniforms.uPattern.value=kb[e.pattern]??0,this.paint(!0)}paint(e){let t=Math.min(3.999,this.heat),n=Math.floor(t),s=Tn.smoothstep(t-n,.15,.85),r=this.room.material.uniforms,a=this.stages[n],o=this.stages[n+1];r.uBg.value.copy(a[0]).lerp(o[0],s),r.uGlow.value.copy(a[1]).lerp(o[1],s),this.letterColor.copy(a[2]).lerp(o[2],s),r.uAccent.value.copy(this.accent),r.uHeat.value=this.heat,r.uDark.value=this.dark;let l=f=>f.r*.2126+f.g*.7152+f.b*.0722,h=(l(r.uBg.value)*.6+l(r.uGlow.value)*.4)*(1-.95*this.dark)>.2?"#17131a":"#fff8ee";if((h!==this.ink||e)&&(this.ink=h,document.documentElement.style.setProperty("--ink",h),document.documentElement.style.setProperty("--paper",h==="#17131a"?"#fff8ee":"#17131a")),e){let f=document.documentElement.style;f.setProperty("--accent",this.world.accent),f.setProperty("--on-accent",l(this.accent)>.3?"#17131a":"#fff"),this.coreLum=l(this.core)}let d=1-Math.min(1,this.heat/4);this.hemi.color.copy(r.uGlow.value).lerp(new Se("#fff"),.6),this.hemi.groundColor.copy(r.uBg.value);let u=1-.93*this.dark;this.hemi.intensity=(.5+.25*d)*u,this.sun.intensity=(1.5+.9*d)*u,this.scene.environmentIntensity=(this.world.metal?.75:.24)*u,this.shadowMat.opacity=.42*u}resize(){let e=innerWidth,t=innerHeight;this.w=e,this.h=t,this.renderer.setPixelRatio(this.dpr),this.renderer.setSize(e,t,!1),this.composer.setPixelRatio(this.dpr),this.composer.setSize(e,t),this.frame(1,!0)}setInset(e={}){this.inset={left:0,right:0,top:0,bottom:0,...e}}frame(e,t){let n=this.insetNow,s=this.inset;for(let x in n)n[x]=t?s[x]:Ni(n[x],s[x],7,e);let r=Math.max(200,this.w-n.left-n.right),a=Math.max(200,this.h-n.top-n.bottom),o=r/a,l=this.camera,c=1.62,h=o<c?Math.pow(c/o,.93):1,d=this.deck=t?this.deckGoal:Ni(this.deck,this.deckGoal,7,e),u=this.tall=Tn.clamp((.92+.33*d-o)/.25,0,1),f=d*(1-u),p=this.deckCam;l.fov=38,l.aspect=o;let _=this.shake*this.shake*(this.calm?.15:1),m=this.time*38;l.position.set(Math.sin(m*1.1)*_*.5+this.kick.x,6.2*(1+(h-1)*(1.12+u*.6))+Math.sin(m*1.7+1)*_*.4+this.kick.y,14.6*h*(1-u*.17)-this.punch*.7),l.position.y+=f*(p.y*h-6.2*(1+(h-1)*1.12)),l.position.z+=f*(p.z-14.6)*h,this.deep=Math.max(u*Tn.clamp(1-(o-.72)*2.7,.35,1),f*p.deep);let g=this.orbit,v=this.orbitGoal,T=this.kick.x*.5,S=(1.75-(h-1)*1.7*(1-u))*(1-f)+p.ty*f,E=u*3.2+p.tz*f;if(g.yaw=Ni(g.yaw,v.yaw,10,e),g.pitch=Ni(g.pitch,v.pitch,10,e),Math.abs(g.yaw)+Math.abs(g.pitch)>1e-4){let x=E+1.6,w=l.position.x-T,N=l.position.y-S,R=l.position.z-x,C=Math.hypot(w,R),F=Math.hypot(C,N),P=Tn.clamp(Math.atan2(N,C)+g.pitch,.04,1.35),k=Math.atan2(w,R)+g.yaw;l.position.set(T+Math.sin(k)*Math.cos(P)*F,S+Math.sin(P)*F,x+Math.cos(k)*Math.cos(P)*F),l.lookAt(T,S,E+1.6*Math.min(1,(Math.abs(g.yaw)+Math.abs(g.pitch))*4))}else l.lookAt(T,S,E);l.rotation.z+=Math.sin(m*.9+2)*_*.02,l.setViewOffset(r,a,-n.left,-n.top,this.w,this.h),l.updateMatrixWorld();let y=this.room.material.uniforms;y.uInv.value.copy(l.matrixWorld).multiply(l.projectionMatrixInverse),y.uCam.value.copy(l.position),y.uAspect.value=this.w/this.h,y.uFocus.value.set((n.left+r/2)/this.w,1-(n.top+a*.4)/this.h)}flash(e,t,n=60){let s=this.flashes.reduce((o,l)=>o.intensity<l.intensity?o:l);s.position.copy(e),s.position.z+=1.6,s.color.set(t);let r=this.letterColor,a=r.r*.21+r.g*.72+r.b*.07;s.intensity=n*(1-.86*Math.min(1,a*1.15))}hit(e,t=0){this.shake=Math.min(1.1,this.shake+e),this.calm||(this.punch=Math.max(this.punch,t))}slowmo(e,t=.12){this.calm||(this.slow=Math.max(this.slow,e),this.slowScale=t)}lines(e){this.calm||(this.room.material.uniforms.uLines.value=Math.max(this.room.material.uniforms.uLines.value,e))}white(e){this.calm||(this.room.material.uniforms.uFlash.value=e)}update(e){let t=e;this.slow>0&&(this.slow-=e,t=e*this.slowScale),this.time+=e;let n=this.room.material.uniforms;n.uTime.value=this.time,n.uStorm.value=this.calm?.25:1,this.heat=Ni(this.heat,this.heatGoal,this.heatGoal>this.heat?3:1.6,e),this.dark=Ni(this.dark,this.darkGoal,5,e),this.shake=Math.max(0,this.shake-e*2.4),this.punch=Ni(this.punch,0,9,e),this.kick.multiplyScalar(Math.exp(-10*e)),n.uLines.value=Math.max(0,n.uLines.value-e*2.6),n.uFlash.value=Math.max(0,n.uFlash.value-e*5);for(let s of this.flashes)s.intensity*=Math.exp(-9*e);return this.bloom.strength=.5-this.heat*.05,this.paint(),this.frame(e),t}render(e){this.composer.render(),!(document.hidden||e>.25)&&(this.watch++,e>.024&&this.slowFrames++,this.watch>=120&&(this.slowFrames>60&&this.dpr>.8&&(this.dpr=Math.max(.75,this.dpr*.8),this.resize()),this.watch=this.slowFrames=0))}};var ho=new D;function Gn(i,e,t,n,s,r){let a=2*Math.PI*s/4,o=Math.max(r-2*s,0),l=Math.PI/4;ho.copy(e),ho[n]=0,ho.normalize();let c=.5*a/(a+o),h=1-ho.angleTo(i)/l;return Math.sign(ho[t])===1?h*c:o/(a+o)+c+c*(1-h)}var ei=class i extends on{constructor(e=1,t=1,n=1,s=2,r=.1){let a=s*2+1;if(r=Math.min(e/2,t/2,n/2,r),super(1,1,1,a,a,a),this.type="RoundedBoxGeometry",this.parameters={width:e,height:t,depth:n,segments:s,radius:r},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let l=new D,c=new D,h=new D(e,t,n).divideScalar(2).subScalar(r),d=this.attributes.position.array,u=this.attributes.normal.array,f=this.attributes.uv.array,p=d.length/6,_=new D,m=.5/a;for(let g=0,v=0;g<d.length;g+=3,v+=2)switch(l.fromArray(d,g),c.copy(l),c.x-=Math.sign(c.x)*m,c.y-=Math.sign(c.y)*m,c.z-=Math.sign(c.z)*m,c.normalize(),d[g+0]=h.x*Math.sign(l.x)+c.x*r,d[g+1]=h.y*Math.sign(l.y)+c.y*r,d[g+2]=h.z*Math.sign(l.z)+c.z*r,u[g+0]=c.x,u[g+1]=c.y,u[g+2]=c.z,Math.floor(g/p)){case 0:_.set(1,0,0),f[v+0]=Gn(_,c,"z","y",r,n),f[v+1]=1-Gn(_,c,"y","z",r,t);break;case 1:_.set(-1,0,0),f[v+0]=1-Gn(_,c,"z","y",r,n),f[v+1]=1-Gn(_,c,"y","z",r,t);break;case 2:_.set(0,1,0),f[v+0]=1-Gn(_,c,"x","z",r,e),f[v+1]=Gn(_,c,"z","x",r,n);break;case 3:_.set(0,-1,0),f[v+0]=1-Gn(_,c,"x","z",r,e),f[v+1]=1-Gn(_,c,"z","x",r,n);break;case 4:_.set(0,0,1),f[v+0]=1-Gn(_,c,"x","y",r,e),f[v+1]=1-Gn(_,c,"y","x",r,t);break;case 5:_.set(0,0,-1),f[v+0]=Gn(_,c,"x","y",r,e),f[v+1]=1-Gn(_,c,"y","x",r,t);break}}static fromJSON(e){return new i(e.width,e.height,e.depth,e.segments,e.radius)}};function Zu(i,e=!1){let t=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),s=new Set(Object.keys(i[0].morphAttributes)),r={},a={},o=i[0].morphTargetsRelative,l=new Nt;l.morphTargetsRelative=o;let c=0;for(let h=0;h<i.length;++h){let d=i[h],u=0,f=0;if(t!==(d.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let p in d.attributes){if(!n.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+p+'" attribute exists among all geometries, or in none of them.'),null;r[p]===void 0&&(r[p]=[]),r[p].push(d.attributes[p]),u++}if(u!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(o!==d.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let p in d.morphAttributes){if(!s.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;if(d.morphAttributes[p].length!==i[0].morphAttributes[p].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have the same number of morph targets for the "'+p+'" morph attribute.'),null;a[p]===void 0&&(a[p]=[]),a[p].push(d.morphAttributes[p]),f++}if(f!==s.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of morph attributes."),null;if(e){let p;if(t)p=d.index.count;else if(d.attributes.position!==void 0)p=d.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,p,h),c+=p}}if(t){let h=0,d=[];for(let u=0;u<i.length;++u){let f=i[u].index;for(let p=0;p<f.count;++p)d.push(f.getX(p)+h);h+=i[u].attributes.position.count}l.setIndex(d)}for(let h in r){let d=em(r[h]);if(!d)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,d)}for(let h in a){let d=a[h][0].length;if(d!==0){l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let u=0;u<d;++u){let f=[];for(let _=0;_<a[h].length;++_)f.push(a[h][_][u]);let p=em(f);if(!p)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(p)}}}return l}function em(i){let e,t,n,s=-1,r=0;for(let c=0;c<i.length;++c){let h=i[c];if(e===void 0&&(e=h.array.constructor),e!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=h.itemSize),t!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;let d=h.isInterleavedBufferAttribute?vn:h.gpuType;if(s===-1&&(s=d),s!==d)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*t}let a=new e(r),o=new jt(a,t,n),l=0;for(let c=0;c<i.length;++c){let h=i[c];if(h.isInterleavedBufferAttribute){let d=l/t;for(let u=0,f=h.count;u<f;u++)for(let p=0;p<t;p++){let _=h.getComponent(u,p);o.setComponent(u+d,p,_)}}else a.set(h.array,l);l+=h.count*t}return s!==void 0&&(o.gpuType=s),o}var zb=new Float64Array(1),TT=new Int32Array(zb.buffer);var Hb=[{keys:"QWERTYUIOP",x:-4.86,z:2.15},{keys:"ASDFGHJKL",x:-4.56,z:3.21},{keys:"ZXCVBNM",x:-3.96,z:4.27}],Gb=1.08,Vb="900 92px Archivo",po=[];for(let[i,e]of Hb.entries())[...e.keys].forEach((t,n)=>po.push({k:t,x:e.x+n*Gb,z:e.z,r:i,w:.98}));po.push({k:"<",x:-5.27,z:4.27,r:2,w:1.44,label:"\u2191",dead:!0},{k:",",x:3.6,z:4.27,r:2,w:.98,dead:!0},{k:".",x:4.68,z:4.27,r:2,w:.98,dead:!0},{k:">",x:5.21,z:3.21,r:1,w:1.12,label:"\u21B5",dead:!0});var CT=Object.fromEntries(po.map(i=>[i.k,i]));function fo(i,e=.8,t=0){i.computeBoundingBox();let{min:n,max:s}=i.boundingBox,r=i.attributes.position;for(let a=0;a<r.count;a++){let o=(r.getY(a)-n.y)/(s.y-n.y),l=1+(e-1)*o;r.setX(a,r.getX(a)*(1+(l-1)*.9)),r.setZ(a,r.getZ(a)*l+t*o)}return i.computeVertexNormals(),i}var uo=i=>{let e=i.index?i.toNonIndexed():i;for(let t of Object.keys(e.attributes))["position","normal"].includes(t)||e.deleteAttribute(t);return e};function Wb(i,e,t){let n;if(i==="slab")n=fo(new ei(e,.3,t,3,.09),.93);else if(i==="sculpt")n=fo(new ei(e,.62,t,4,.13),.74,-.03);else if(i==="pebble")n=new ei(e*.98,.56,t*.98,6,.28);else if(i==="round"){let s=new ln(.44,.44,.16,32);s.scale(e/.98,1,1),s.translate(0,.22,0);let r=new ln(.09,.09,.5,8);r.translate(0,-.06,0),n=Zu([uo(s),uo(r)])}else if(i==="hex")n=new ln(.5,.58,.46,6),n.scale(e/.98,1,.98),n=uo(n),n.computeVertexNormals();else if(i==="brick"){let s=[uo(new ei(e,.46,t,2,.04))];for(let[r,a]of[[-.25,-.25],[.25,-.25],[-.25,.25],[.25,.25]]){let o=new ln(.14,.14,.13,14);o.translate(r*e,.28,a),s.push(uo(o))}n=Zu(s)}else i==="piano"&&(n=fo(new ei(e*1.03,.4,t*1.03,3,.05),.97));return n.computeBoundingBox(),n.userData.top=n.boundingBox.max.y,n}var Vc=class{constructor(e){this.group=new Tt,e.add(this.group),this.keys=new Map,this.time=0,this.heatmap=null,this.hint=null,this.thump=0,this.vThump=0,this.lcd=document.createElement("canvas"),this.lcd.width=1024,this.lcd.height=128,this.lcdTex=new Ei(this.lcd),this.lcdTex.colorSpace=$t,this.lcdTex.anisotropy=4,this.white=new Se("#fff"),this.tmp=new Se}setSkin(e,t){let n=new Se(t);if(this.litInk=new Se(n.r*.21+n.g*.72+n.b*.07>.4?"#17131a":"#fff"),this.skin===e){this.accent=new Se(t);return}this.skin=e,this.accent=new Se(t),this.pulse=e.pulse?new Se(e.pulse):null,this.group.traverse(g=>{g.isMesh&&(g.geometry.dispose(),g.material.map&&g.material.map!==this.lcdTex&&g.material.map.dispose(),g.material.dispose())}),this.group.clear(),this.keys.clear();let s=new Et({color:e.body,roughness:Math.max(.35,e.rough),metalness:e.metal?.9:.1}),r=new Ue(fo(new ei(12.5,.36,5,4,.16),.985),s);r.position.set(-.11,.17,3.72),r.receiveShadow=!0,r.castShadow=!0,this.group.add(r),this.glowMat=new Qt({color:"#000"});let a=new Ue(new Sn(11.95,3.3),this.glowMat);a.rotation.x=-Math.PI/2,a.position.set(-.1,.356,3.21),this.group.add(a);let o=new Map,l=g=>(o.has(g)||o.set(g,Wb(e.shape,g,.98)),o.get(g)),c=this.legends(e);po.forEach((g,v)=>{let T=e.shape==="piano"&&g.r===1,S=e.caps?e.caps[(v+g.r)%e.caps.length]:T||g.dead&&e.alt?e.alt:e.cap,E=new Et({color:S,roughness:e.rough,metalness:e.metal||0,transparent:!!e.clear,opacity:e.clear?.82:1}),y=new Ue(l(g.w),E);y.castShadow=!0,y.receiveShadow=!0;let x=new Tt,w=.36+(e.shape==="round"?.34:-y.geometry.boundingBox.min.y+.04)+(e.shape==="sculpt"?[.1,.03,0][g.r]:0)+(T?.12:0);if(x.position.set(g.x,w,g.z),x.add(y),e.ring){let R=new Ue(new Ca(.44,.045,8,36),new Et({color:e.ring,metalness:1,roughness:.25}));R.rotation.x=Math.PI/2,R.scale.x=g.w/.98,R.position.y=.3,x.add(R)}let N=new Ue(new Sn(.62,.62),new Qt({map:c.get(g.label||g.k),transparent:!0,depthWrite:!1,color:T&&e.altLegend?e.altLegend:e.legend,toneMapped:!1}));N.rotation.x=-Math.PI/2,N.position.y=y.geometry.userData.top+.012,N.renderOrder=2,x.add(N),this.group.add(x),this.keys.set(g.k,{...g,pivot:x,cap:y,mat:E,leg:N,y0:w,base:new Se(S),legBase:N.material.color.clone(),y:0,v:0,tx:0,tz:0,lit:0,bad:0,gone:0,queue:[],squash:0,vs:0})});let h=e.shape==="round"?new ei(6.4,.24,.72,3,.12):fo(new ei(6.4,e.shape==="slab"?.3:.42,.86,4,.1),.95);h.computeBoundingBox();let d=new Et({color:e.caps?e.body:e.cap,roughness:e.rough,metalness:e.metal||0}),u=new Ue(h,d);u.castShadow=!0,u.receiveShadow=!0;let f=new Tt,p=.4-h.boundingBox.min.y;f.position.set(0,p,5.32),f.add(u);let _=new Ue(new Sn(5.2,.6),new Qt({map:this.lcdTex,toneMapped:!1}));_.rotation.x=-Math.PI/2,_.position.y=h.boundingBox.max.y+.012,f.add(_),this.group.add(f),this.keys.set(" ",{k:" ",x:0,z:5.32,r:3,pivot:f,cap:u,mat:d,y0:p,base:d.color.clone(),y:0,v:0,tx:0,tz:0,lit:0,bad:0,gone:0,queue:[],squash:0,vs:0}),this.caps=[...this.keys.values()].map(g=>(g.cap.userData.key=g.k,g.cap)),this.lcdKey="";let m=this.group.scale.z;this.group.scale.z=0,this.stretch((m-1)/1.5),this.screen(...this.lcdArgs||["","","",0])}legends(){let e=new Map;for(let t of po){let n=t.label||t.k;if(e.has(n))continue;let s=document.createElement("canvas");s.width=s.height=128;let r=s.getContext("2d");r.font=Vb,r.fontStretch="expanded",r.textAlign="center",r.textBaseline="middle",r.fillStyle="#fff",r.fillText(n,64,n===","||n==="."?48:70);let a=new Ei(s);a.colorSpace=$t,a.anisotropy=8,e.set(n,a)}return e}screen(e,t,n,s=0){this.lcdArgs=[e,t,n,s];let r=e+"|"+t+"|"+n+s+this.accent?.getHexString();if(r===this.lcdKey)return;this.lcdKey=r;let a=this.lcd,o=a.getContext("2d");o.fillStyle="#0b0a0d",o.fillRect(0,0,1024,128),o.textBaseline="middle",o.fontStretch="expanded",o.font="900 60px Archivo",o.fillStyle="#fff8ee",o.textAlign="left",o.fillText(e,34,68),o.textAlign="right",o.fillText(n,990,68),o.textAlign="left";let l=o.measureText(t).width,c=t.slice(0,s),h=o.measureText(c).width,d=512-l/2;o.fillStyle="#"+(this.accent?.getHexString()||"ff3b14"),o.fillText(c,d,68),o.fillStyle="#fff8ee",o.fillText(t.slice(s),d+h,68),this.lcdTex.needsUpdate=!0}pos(e,t=new D){let n=this.keys.get(e)||this.keys.get(" ");return t.set(n.x,n.y0+.4,n.z*this.group.scale.z+this.group.position.z)}press(e,{good:t=!0,power:n=1}={}){let s=this.keys.get(e);if(s){s.v-=9,s.y=Math.min(s.y,-.1),s.vs+=6*(this.skin.squish||1),t?s.lit=1:s.bad=1,this.vThump-=.5*n;for(let r of this.keys.values()){if(r===s)continue;let a=r.x-s.x,o=r.z-s.z,l=Math.hypot(a,o);l<4.6&&r.queue.push({t:l*.034,v:(t?1.7:.7)*n*Math.exp(-l*.5),dx:a/l,dz:o/l})}}}slam(e=1){for(let t of this.keys.values())t.queue.push({t:Math.abs(t.x)*.018+(t.z-2)*.03,v:2.6*e,dx:0,dz:.5});this.vThump-=1.6*e}wave(){for(let e of this.keys.values()){let t=(e.x+6)*.045+(e.z-2)*.02;e.queue.push({t,v:5,dx:.6,dz:0,lit:1},{t:t+.55,v:3,dx:-.6,dz:0,lit:.6})}}pop(e){let t=this.keys.get(e);if(!t||t.gone>0||!t.leg)return null;let n=new Tt,s=new Ue(t.cap.geometry,t.mat.clone());s.castShadow=!0,s.material.emissive.copy(this.accent).multiplyScalar(.7);let r=t.leg.clone();return n.add(s,r),n.position.copy(this.pos(e)),t.gone=.55,n}stretch(e){let t=1+1.5*e;if(t!==this.group.scale.z){this.group.scale.z=t,this.group.position.z=1.6*(1-t),this.group.updateMatrixWorld(!0);for(let n of this.keys.values())n.leg&&(n.leg.scale.y=1/Math.pow(t,.75))}}setHeatmap(e){this.heatmap=e}update(e,t){this.time+=e;let n=Math.min(e,.033),s=this.skin.rgb;this.vThump+=(-this.thump*420-this.vThump*22)*n,this.thump+=this.vThump*n,this.group.position.y=this.thump*.28,this.group.rotation.x=this.thump*.03;let r=this.skin.squish?13:24;for(let a of this.keys.values()){for(let u=a.queue.length-1;u>=0;u--){let f=a.queue[u];(f.t-=e)<=0&&(a.v+=f.v,f.lit&&(a.lit=Math.max(a.lit,f.lit)),a.tz+=f.dx*f.v*.03,a.tx-=f.dz*f.v*.03,a.queue.splice(u,1))}a.v+=(-a.y*620-a.v*r)*n,a.y=Math.max(-.2,a.y+a.v*n),a.vs+=(-a.squash*500-a.vs*(this.skin.squish?9:20))*n,a.squash+=a.vs*n,a.tx*=Math.exp(-9*e),a.tz*=Math.exp(-9*e),a.lit*=Math.exp(-3.4*e),a.bad*=Math.exp(-6*e);let o=a.y0+a.y,l=!0;a.gone>0&&(a.gone-=e,a.gone>.2?l=!1:(o+=a.gone*14,a.gone<=0&&(a.v=-3.5,a.gone=0))),a.pivot.visible=l,a.pivot.position.y=o,a.pivot.position.x=a.x+(a.bad>.05?Math.sin(this.time*70)*a.bad*.07:0),a.pivot.rotation.set(a.tx,0,a.tz);let c=Tn.clamp(a.squash*.35,-.25,.3);a.pivot.scale.set(1+c*.4,1-c,1+c*.4);let h=a.mat.emissive;if(h.setRGB(0,0,0),s&&(this.tmp.setHSL((a.x*.045+a.z*.03-this.time*.16+10)%1,1,.5),h.copy(this.tmp).multiplyScalar(.16+a.lit*.9+t*.05),a.leg&&a.leg.material.color.copy(a.legBase).lerp(this.tmp,.55)),this.pulse){let u=Math.max(0,Math.sin(a.x*.55+a.z*.8-this.time*(3+t)));h.copy(this.pulse).multiplyScalar(.07+Math.pow(u,14)*(.5+t*.12))}let d=this.hint===a.k;d&&(this.tmp.copy(this.accent).multiplyScalar(.42+.14*Math.sin(this.time*7)),h.add(this.tmp)),this.heatmap&&this.heatmap[a.k]&&(this.tmp.set("#ff1f1f").multiplyScalar(this.heatmap[a.k]*(.7+.3*Math.sin(this.time*4))),h.add(this.tmp)),a.lit>.01&&(this.tmp.copy(this.pulse||this.accent).multiplyScalar(a.lit*1.25),h.add(this.tmp)),a.bad>.01&&(this.tmp.setRGB(.55,0,.02).multiplyScalar(a.bad),h.add(this.tmp)),a.leg&&!s&&a.leg.material.color.copy(a.legBase).lerp(this.litInk,Math.min(1,a.lit+(d?.5:0))).multiplyScalar(this.skin.litLegend?1.35:1)}this.pulse?this.glowMat.color.copy(this.pulse).multiplyScalar(.55+.2*Math.sin(this.time*5)*Math.sin(this.time*13)+t*.12):s?this.glowMat.color.setHSL((10-this.time*.16)%1,1,.4):this.glowMat.color.set(this.skin.body).multiplyScalar(.3).lerp(this.accent,Math.min(1,t*.2))}};import Xb from"https://cdn.jsdelivr.net/npm/opentype.js@1.3.4/+esm";var Wc=class extends ns{constructor(e){super(e),this.reversed=!1}load(e,t,n,s){let r=this,a=new wr(this.manager);a.setPriority(this.priority),a.setCache(this.cache),a.setPath(this.path),a.setResponseType("arraybuffer"),a.setRequestHeader(this.requestHeader),a.setWithCredentials(this.withCredentials),a.load(e,function(o){try{t(r.parse(o))}catch(l){s?s(l):console.error(l),r.manager.itemError(e)}},n,s)}parse(e){function t(s,r){let a=Math.round,o={},l=1e5/((s.unitsPerEm||2048)*72),c=s.encoding.cmap.glyphIndexMap,h=Object.keys(c);for(let d=0;d<h.length;d++){let u=h[d],f=s.glyphs.glyphs[c[u]];if(u!==void 0){let p={ha:a(f.advanceWidth*l),x_min:a(f.xMin*l),x_max:a(f.xMax*l),o:""};r&&(f.path.commands=n(f.path.commands)),f.path.commands.forEach(function(_){_.type.toLowerCase()==="c"&&(_.type="b"),p.o+=_.type.toLowerCase()+" ",_.x!==void 0&&_.y!==void 0&&(p.o+=a(_.x*l)+" "+a(_.y*l)+" "),_.x1!==void 0&&_.y1!==void 0&&(p.o+=a(_.x1*l)+" "+a(_.y1*l)+" "),_.x2!==void 0&&_.y2!==void 0&&(p.o+=a(_.x2*l)+" "+a(_.y2*l)+" ")}),Array.isArray(f.unicodes)&&f.unicodes.length>0?f.unicodes.forEach(function(_){o[String.fromCodePoint(_)]=p}):o[String.fromCodePoint(f.unicode)]=p}}return{glyphs:o,familyName:s.getEnglishName("fullName"),ascender:a(s.ascender*l),descender:a(s.descender*l),underlinePosition:s.tables.post.underlinePosition,underlineThickness:s.tables.post.underlineThickness,boundingBox:{xMin:s.tables.head.xMin,xMax:s.tables.head.xMax,yMin:s.tables.head.yMin,yMax:s.tables.head.yMax},resolution:1e3,original_font_information:s.tables.name}}function n(s){let r=[],a;s.forEach(function(l){l.type.toLowerCase()==="m"?(a=[l],r.push(a)):l.type.toLowerCase()!=="z"&&a.push(l)});let o=[];return r.forEach(function(l){let c={type:"m",x:l[l.length-1].x,y:l[l.length-1].y};o.push(c);for(let h=l.length-1;h>0;h--){let d=l[h],u={type:d.type};d.x2!==void 0&&d.y2!==void 0?(u.x1=d.x2,u.y1=d.y2,u.x2=d.x1,u.y2=d.y1):d.x1!==void 0&&d.y1!==void 0&&(u.x1=d.x1,u.y1=d.y1),u.x=l[h-1].x,u.y=l[h-1].y,o.push(u)}}),o}return t(Xb.parse(e),this.reversed)}};var Xc=class{constructor(e){this.isFont=!0,this.type="Font",this.data=e}generateShapes(e,t=100,n="ltr"){let s=[],r=qb(e,t,this.data,n);for(let a=0,o=r.length;a<o;a++)s.push(...r[a].toShapes());return s}};function qb(i,e,t,n){let s=Array.from(i),r=e/t.resolution,a=(t.boundingBox.yMax-t.boundingBox.yMin+t.underlineThickness)*r,o=[],l=0,c=0;(n=="rtl"||n=="tb")&&s.reverse();for(let h=0;h<s.length;h++){let d=s[h];if(d===`
`)l=0,c-=a;else{let u=$b(d,r,l,c,t);n=="tb"?(l=0,c+=t.ascender*r):l+=u.offsetX,o.push(u.path)}}return o}function $b(i,e,t,n,s){let r=s.glyphs[i]||s.glyphs["?"];if(!r){console.error('THREE.Font: character "'+i+'" does not exists in font family '+s.familyName+".");return}let a=new ka,o,l,c,h,d,u,f,p;if(r.o){let _=r._cachedOutline||(r._cachedOutline=r.o.split(" "));for(let m=0,g=_.length;m<g;)switch(_[m++]){case"m":o=_[m++]*e+t,l=_[m++]*e+n,a.moveTo(o,l);break;case"l":o=_[m++]*e+t,l=_[m++]*e+n,a.lineTo(o,l);break;case"q":c=_[m++]*e+t,h=_[m++]*e+n,d=_[m++]*e+t,u=_[m++]*e+n,a.quadraticCurveTo(d,u,c,h);break;case"b":c=_[m++]*e+t,h=_[m++]*e+n,d=_[m++]*e+t,u=_[m++]*e+n,f=_[m++]*e+t,p=_[m++]*e+n,a.bezierCurveTo(d,u,f,p,c,h);break}}return{offsetX:r.ha*e,path:a}}function Yb(i,e,t,n){let s=[];for(let r=0;r<i.length;r++){let a=i[r],o=i[(r+1)%i.length],l=e*a[0]+t*a[1]-n,c=e*o[0]+t*o[1]-n;if(l<=0&&s.push(a),l<0&&c>0||l>0&&c<0){let h=l/(l-c);s.push([a[0]+(o[0]-a[0])*h,a[1]+(o[1]-a[1])*h])}}return s}var Zb=i=>{let e=0;for(let t=0;t<i.length;t++){let n=i[t],s=i[(t+1)%i.length];e+=n[0]*s[1]-s[0]*n[1]}return e/2};function Jb(i,e,t){let n=!1;for(let s of i)for(let r=0,a=s.length-1;r<s.length;a=r++){let[o,l]=s[r],[c,h]=s[a];l>t!=h>t&&e<(c-o)*(t-l)/(h-l)+o&&(n=!n)}return n}function tm(i,e,t,n=Math.random,s=3,r=3){let a=1/0,o=1/0,l=-1/0,c=-1/0;for(let m of i)for(let[g,v]of m)a=Math.min(a,g),l=Math.max(l,g),o=Math.min(o,v),c=Math.max(c,v);let h=[],d=(l-a)/s,u=(c-o)/r,f=t/2;for(let m=0;m<r;m++)for(let g=0;g<s;g++)h.push([a+(g+.1+.8*n())*d,o+(m+.1+.8*n())*u]);let p=[];for(let m of i)for(let g=0;g<m.length;g++){let v=m[g],T=m[(g+1)%m.length];(v[0]!==T[0]||v[1]!==T[1])&&p.push([v,T])}let _=[];return h.forEach((m,g)=>{let v=h.filter((C,F)=>F!==g).map(C=>{let F=C[0]-m[0],P=C[1]-m[1],k=Math.hypot(F,P)||1e-9;return{nx:F/k,ny:P/k,d:(F/k*(m[0]+C[0])+P/k*(m[1]+C[1]))/2}}),T=[],S=[],E=[],y=(C,F,P,k,L,z,U)=>{T.push(C,F,P),S.push(k,L,z),E.push(U)},x=(C,F,P)=>{let k=F[0]-C[0],L=F[1]-C[1],z=Math.hypot(k,L);if(z<1e-6)return;let U=L/z,X=-k/z;y(C[0],C[1],-f,U,X,0,P),y(F[0],F[1],-f,U,X,0,P),y(F[0],F[1],f,U,X,0,P),y(C[0],C[1],-f,U,X,0,P),y(F[0],F[1],f,U,X,0,P),y(C[0],C[1],f,U,X,0,P)},w=0,N=0,R=0;for(let C of e){let F=C;for(let P of v)if(F=Yb(F,P.nx,P.ny,P.d),F.length<3)break;if(!(F.length<3))for(let P=1;P<F.length-1;P++){let k=F[0],L=F[P],z=F[P+1],U=Zb([k,L,z]);U<1e-9||(w+=U,N+=U*(k[0]+L[0]+z[0])/3,R+=U*(k[1]+L[1]+z[1])/3,y(k[0],k[1],f,0,0,1,0),y(L[0],L[1],f,0,0,1,0),y(z[0],z[1],f,0,0,1,0),y(z[0],z[1],-f,0,0,-1,0),y(L[0],L[1],-f,0,0,-1,0),y(k[0],k[1],-f,0,0,-1,0))}}if(!(w<1e-4)){for(let[C,F]of p){let P=0,k=1;for(let L of v){let z=L.nx*C[0]+L.ny*C[1]-L.d,U=L.nx*F[0]+L.ny*F[1]-L.d;if(z>0&&U>0){P=1,k=0;break}z>0?P=Math.max(P,z/(z-U)):U>0&&(k=Math.min(k,z/(z-U)))}k-P>1e-6&&x([C[0]+(F[0]-C[0])*P,C[1]+(F[1]-C[1])*P],[C[0]+(F[0]-C[0])*k,C[1]+(F[1]-C[1])*k],0)}for(let C of v){let F=C.nx*C.d,P=C.ny*C.d,k=-C.ny,L=C.nx,z=-1e3,U=1e3;for(let H of v){if(H===C)continue;let Y=H.nx*k+H.ny*L,re=H.d-(H.nx*F+H.ny*P);if(Math.abs(Y)<1e-9){re<0&&(z=1,U=0);continue}Y>0?U=Math.min(U,re/Y):z=Math.max(z,re/Y)}if(U-z<1e-6)continue;let X=[z,U];for(let[H,Y]of p){let re=C.nx*H[0]+C.ny*H[1]-C.d,Ee=C.nx*Y[0]+C.ny*Y[1]-C.d;if(re>0==Ee>0)continue;let qe=re/(re-Ee),Z=(H[0]+(Y[0]-H[0])*qe-F)*k+(H[1]+(Y[1]-H[1])*qe-P)*L;Z>z&&Z<U&&X.push(Z)}X.sort((H,Y)=>H-Y);for(let H=0;H<X.length-1;H++){let Y=(X[H]+X[H+1])/2;X[H+1]-X[H]>1e-5&&Jb(i,F+k*Y,P+L*Y)&&x([F+k*X[H],P+L*X[H]],[F+k*X[H+1],P+L*X[H+1]],1)}}N/=w,R/=w;for(let C=0;C<T.length;C+=3)T[C]-=N,T[C+1]-=R;_.push({position:new Float32Array(T),normal:new Float32Array(S),core:new Float32Array(E),center:[N,R],area:w})}}),_}var Un=i=>i.trim().split(/\s+/),Ui=Un(`bus leg coat park jar zone wolf age chair use quiz air rock horse nose barn jam plant moon nest
grass under train gold uncle farm ocean tree milk loop dust cake frog lamp jump kick desk wave fire salt bell drum
kite lion mint nail open pipe rain sofa tent vase yard bone chip door echo fish gate hand iron joke king leaf mask
note oven path ring snow toad unit vest wing yolk zero bird clay dawn easy flag glow hero idea junk kiwi luck maze
neon opal pond rope soup tile urge view wish yoga zoom brick cloud dance eagle flame ghost hotel ivory juice knife`),Fi=Un(`bucket candle dragon engine feather garden hammer island jacket kettle ladder magnet napkin
orange pepper rabbit saddle temple violin walnut yellow zigzag anchor bottle carrot danger empire fossil goblin
hockey insect jungle kitten lizard muffin number oyster pocket quartz rocket sticky tunnel velvet window basket
camera dinner escape finger guitar harbor invent jigsaw lemon market nephew object puzzle ribbon silver thread
upside volume wizard banjo copper doodle elbow flavor gravel hollow igloo jelly koala lounge mirror nickel orbit
pickle quiver riddle shadow turtle utopia vacuum whisper yogurt zipper blanket captain diamond evening freedom`),qc=Un(`adventure blueberry chocolate dangerous education fireplace greatness happiness important
jellyfish knowledge lightning marvelous nightmare operation pineapple quicksand raspberry submarine telephone
umbrella vegetable waterfall xylophone yesterday zookeeper bodyguard crocodile dragonfly explosion
furniture gymnastics harmonica invisible kangaroo labyrinth machinery newspaper orchestra porcupine questions
rectangle snowflake telescope underwater volleyball wonderful airplanes butterfly cinnamon dinosaur elephant`),Kb=Un(`ash dash flash glass salad flask lash shall half gala hall fall gas sag lad slash saga glad flag
flags alas ask skall gash slag jag lass dads falls halls salads flasks alfalfa hash gags sass gallas`).filter(i=>!["skall","gallas"].includes(i)),jb=Un(`type quit were rope tower pretty power write outer trope proper query queue poetry pewter require
property yeti wire tire your riot quote route opera tutor pottery territory typewriter otter petty wrote trip
pout ripe tour equip upper poet europe error twirl repertoire`).filter(i=>/^[qwertyuiop]+$/.test(i)),Qb=Un(`zinc vibe cabin mixer venom combo bronze zombie vaccine cinnamon bacon maximum convex banana
bomb climb comic mango lemon women number cannon carbon combine moving xenon nacho zebra bonbon cactus balcony`),im=Un(`balloon coffee rabbit pizza bubble puddle giggle hammer pepper little cookie moose spoon goose
kitten puppy cherry jelly noodle bottle ladder butter mirror yellow button happy funny hobby letter tunnel zipper
wiggle dizzy buzz fizz grill skill dress floor cheese needle wheel address success`),sm=Un(`taco ramen waffle pickle bagel noodle mango burger pancake sushi pretzel curry nacho dumpling
cheese popcorn lasagna brownie omelet biscuit falafel pudding avocado spaghetti meatball croissant samosa donut
gravy sprinkle butter toast honey peanut kebab`),Ju=Un(`otter panda gecko moose llama badger walrus ferret penguin lobster hamster giraffe leopard octopus
ostrich buffalo gorilla cheetah raccoon meerkat hedgehog flamingo squirrel tortoise platypus wombat jackal
yak zebra newt sloth beaver falcon parrot iguana`),rm=Un(`comet orbit lunar rocket nebula saturn meteor cosmos galaxy planet quasar eclipse gravity
stardust satellite asteroid astronaut telescope mars pluto venus rover alien crater launch vacuum pulsar horizon
spaceship supernova jupiter moonwalk zenith`),nm=Un(`ghost witch zombie coffin goblin vampire phantom cobweb pumpkin mummy skeleton monster haunted
cauldron midnight graveyard werewolf scream shadow curse banshee cackle crypt broom potion howl raven spider
dungeon nightmare lantern fang creak`),am=Un(`bang crash boom splat whack thud clank crunch zap pow kaboom sizzle thump clatter rumble snap
crackle fizz whoosh splash creak buzz honk squeak clang smash plop rattle bonk jingle ding screech`),Ku=Un(`rhythm awkward zigzag sixths twelfth jukebox quizzical syzygy gazebo bookkeeper onyx pajama
rhubarb vortex wizard jinx quirky larynx kazoo buffoon fluffy bungalow kiosk haiku quartz espionage jackpot
pneumonia unknown bagpipes`),eM=["the kettle hums and the window fogs","slow hands find the right keys first","rain taps the roof like a patient typist","nothing is late and nothing is waiting","a quiet desk is a small kind of harbor","let the next word come to you","warm tea and a cold morning agree","the cat has claimed the good chair again","breathe out on every last letter","old trees keep excellent time","the moon does its homework in the lake","soft shoes on a wooden floor","every key is a tiny door closing gently","clouds have never missed a deadline","bread is just flour that learned to wait","the lighthouse blinks and the sea nods","small rivers know all the shortcuts","fold the day like a clean shirt","somewhere a train is exactly on time","the garden grows while you are not looking","candle light makes everything a story","your shoulders can come down now","snow is the quietest kind of applause","one good word and then another"],ju=[...Ui,...Fi],$c=[...new Set([...Ui,...Fi,...qc,...sm,...Ju,...rm,...am,...Ku,...im])],yt=(i,e,t,n,s,r=null,a=0)=>({name:i,blurb:e,pool:t,count:n,wpm:s,twist:r,boss:a}),Qu=[{name:"Warm Up",levels:[yt("First Clack","Short words. Break everything.",Ui,10,24),yt("Home Run","Fingers never leave the middle row.",Kb,12,25),yt("Top Shelf","Everything lives on the top row.",jb,12,26),yt("Basement","Reach down for the awkward keys.",Qb,12,26),yt("Seeing Double","Every word has a pair in it.",im,13,28),yt("The Press","Smash words to hold it up. Break it to win.",Ui,14,28,null,15)]},{name:"Showtime",levels:[yt("Hangry","Words you can eat.",sm,13,30),yt("Sea Legs","The floor will not sit still.",Fi,13,31,"sway"),yt("Quicksand","Finish the word before it sinks.",Ui,14,31,"sink"),yt("Lights Out","Read ahead. Your hits are the only light.",Ui,14,32,"dark"),yt("Zoo Escape","They are already out of the cages.",Ju,14,33,"hop"),yt("Press Two","It learned from last time.",Fi,15,34,null,20)]},{name:"Wrong Way Up",levels:[yt("Handstand","Every letter is upside down.",Ui,14,34,"flip"),yt("Lift Off","Low gravity, long orbits.",rm,14,35,"float"),yt("Mirror Mirror","Letters face the other way.",Fi,14,35,"mirror"),yt("Stampede","The word is running at you.",Fi,14,36,"charge"),yt("Turnstile","It keeps turning. So do you.",Ui,15,37,"spin"),yt("Press Three","Now it wants the furniture.",Fi,17,38,"sway",25)]},{name:"After Dark",levels:[yt("Haunted","Something is under the floor.",nm,14,38,"sink"),yt("Onomatopoeia","Words that already sound broken.",am,16,40),yt("Fine Print","Tiny words. Big consequences.",Fi,15,40,"tiny"),yt("Long Haul","Nine letters or go home.",qc,12,40),yt("Night Shift","Dark, and they hop.",Ju,15,41,"dark"),yt("Press Four","You can hear it breathing.",nm,18,42,"dark",29)]},{name:"Meltdown",levels:[yt("Knuckle Knots","Spellings with a grudge.",Ku,14,40),yt("Tumble Dry","Turning and upside down.",Ui,16,44,"spin"),yt("Bull Run","Long words, short runway.",qc,13,44,"charge"),yt("Reflections","Mirrored knots.",Ku,14,42,"mirror"),yt("Full Volume","A bit of everything, all at once.",$c,20,48),yt("The Last Press","It brought its whole weight.",[...Fi,...qc],24,50,"hop",34)]}],Vt=Qu.flatMap((i,e)=>i.levels.map((t,n)=>({...t,chapter:e,n:n+1}))).map((i,e)=>({...i,id:e+1}));function mo(i){let e=i>>>0;return()=>{e=e+1831565813|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}function os(i,e=Math.random){let t=[...new Set(i)],n=[],s="";return()=>{if(!n.length){n=[...t];for(let r=n.length-1;r>0;r--){let a=Math.floor(e()*(r+1));[n[r],n[a]]=[n[a],n[r]]}n.length>1&&n[n.length-1]===s&&n.reverse()}return s=n.pop()}}function om(i=Math.random){let e=os(eM,i),t=[];return()=>(t.length||(t=e().split(" ")),t.shift())}function lm(i,e=40){let t=new Set(i.map(n=>n.toLowerCase()));return $c.map(n=>[n,[...n].filter(s=>t.has(s)).length/Math.sqrt(n.length)]).filter(n=>n[1]>0).sort((n,s)=>s[1]-n[1]).slice(0,e).map(n=>n[0])}var Zc=3,ed=1,Oi=.62,td=new Map;async function dm(i){return td.has(i)||td.set(i,new Wc().loadAsync(`./fonts/${i}.woff`).then(e=>new nd(new Xc(e),i))),td.get(i)}var nd=class{constructor(e,t){this.font=e,this.id=t,this.cache=new Map;let n=new As(e.generateShapes("H",1));n.computeBoundingBox(),this.size=Zc/(n.boundingBox.max.y-n.boundingBox.min.y)}get(e){if(this.cache.has(e))return this.cache.get(e);let t=this.font.generateShapes(e,this.size),n=this.id==="press-start-2p"?1:7,s=[],r=[],a=new Ar;for(let m of t){let g=m.extractPoints(n),v=g.shape,T=g.holes,S=y=>(y.length>1&&y[0].equals(y[y.length-1])&&y.pop(),y);S(v),T.forEach(S),mn.isClockWise(v)&&v.reverse(),T.forEach(y=>{mn.isClockWise(y)||y.reverse()}),v.forEach(y=>a.expandByPoint(y));let E=[v,...T].flat();for(let y of mn.triangulateShape(v,T)){let x=y.map(w=>[E[w].x,E[w].y]);(x[1][0]-x[0][0])*(x[2][1]-x[0][1])-(x[2][0]-x[0][0])*(x[1][1]-x[0][1])<0&&(x=[x[0],x[2],x[1]]),r.push(x)}s.push(v.map(y=>[y.x,y.y]),...T.map(y=>y.map(x=>[x.x,x.y])))}let o=-(a.min.x+a.max.x)/2,l=-a.min.y,c=m=>{m[0]+=o,m[1]+=l};s.forEach(m=>m.forEach(c)),r.forEach(m=>m.forEach(c));let h=new Ci(t,{depth:ed-.16,curveSegments:n,bevelEnabled:!0,bevelSize:.07,bevelOffset:-.07,bevelThickness:.08,bevelSegments:2});h.translate(o,l,-(ed-.16)/2),h.setAttribute("aCore",new jt(new Float32Array(h.attributes.position.count),1)),h.clearGroups();let d=new Ci(t,{depth:.5,curveSegments:Math.min(n,4),bevelEnabled:!1});d.center();let u=new Ci(t,{depth:.4,curveSegments:Math.min(n,4),bevelEnabled:!0,bevelSize:.28,bevelThickness:.1,bevelSegments:1});u.center();let f=mo(e.charCodeAt(0)*977),p=tm(s,r,ed,f).map(m=>{let g=new Nt;return g.setAttribute("position",new jt(m.position,3)),g.setAttribute("normal",new jt(m.normal,3)),g.setAttribute("aCore",new jt(m.core,1)),g.computeBoundingSphere(),{geo:g,x:m.center[0],y:m.center[1],area:m.area}}),_={whole:h,thin:d,fat:u,shards:p,width:a.max.x-a.min.x,height:a.max.y-a.min.y};return this.cache.set(e,_),_}warm(){let e=[..."ETAOINSHRDLCUMWFGYPBVKJXQZ"].filter(n=>!this.cache.has(n)),t=()=>{let n=performance.now();for(;e.length&&performance.now()-n<6;)this.get(e.shift());e.length&&setTimeout(t,16)};t()}};function Jc(i){let e=new Et({roughness:.55,metalness:0});return e.userData.uCore={value:i},e.userData.uGlow={value:1.6},e.userData.uWhite={value:0},e.onBeforeCompile=t=>{t.uniforms.uCore=e.userData.uCore,t.uniforms.uGlow=e.userData.uGlow,t.uniforms.uWhite=e.userData.uWhite,t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
attribute float aCore; varying float vCore;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vCore = aCore;`),t.fragmentShader=t.fragmentShader.replace("#include <common>",`#include <common>
varying float vCore; uniform vec3 uCore; uniform float uGlow, uWhite;`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
diffuseColor.rgb = mix(diffuseColor.rgb, uCore*.25, vCore); totalEmissiveRadiance = mix(totalEmissiveRadiance, uCore * uGlow * (.42 + .58 * clamp(dot(normal, normalize(vec3(-.35,.7,.6))), 0., 1.)), vCore) + vec3(uWhite);`)},e}var cm=new D,hm=new Mn,um=new D,Yc=class{constructor(e,t,n,{gold:s=null,twist:r=null,maxWidth:a=13.4}={}){this.text=t,this.twist=r,this.group=new Tt,this.letters=[],this.age=0,this.seed=Math.random()*9;let o=.16,l=[...t].map(d=>e.get(d)),c=l.reduce((d,u)=>d+u.width+o,-o),h=-c/2;this.scale=Math.min(1.05,a/c)*(r==="tiny"?.42:1),l.forEach((d,u)=>{let f=new Tt;f.position.x=h+d.width/2,h+=d.width+o;let p=s||n[u%n.length],_=new Ue(d.whole,p);_.castShadow=!0,_.receiveShadow=!0;let m=new Tt;m.add(_),f.add(m),r==="flip"?(m.rotation.z=Math.PI,m.position.y=d.height):r==="mirror"&&(m.scale.x=-1),this.group.add(f),this.letters.push({ch:t[u],g:d,node:f,inner:m,mesh:_,mat:p,shards:null,hit:!1,sx:0,vx:0,rz:0,vr:0,sy:0,vy:0,x0:f.position.x})}),this.group.scale.setScalar(this.scale),this.drop=1,this.place(0)}arrive(e,t){this.from=e,this.drop=t?0:1,this.landed=t,this.place(0)}center(e,t=new D){let n=this.letters[e];return n.inner.updateWorldMatrix(!0,!1),t.set(0,n.g.height/2,.3).applyMatrix4(n.inner.matrixWorld)}top(){return Oi+Zc*this.scale}focus(e,t){this.letters.forEach((n,s)=>{n.next=s===e&&!n.hit,n.hit||(n.mesh.material=n.next?t:n.mat)})}nudge(e,t){this.letters.forEach((n,s)=>{let r=s-e,a=t/(1+Math.abs(r)*1.6);n.vr+=(r===0?(Math.random()-.5)*2:-Math.sign(r))*a*1.5,n.vy+=a*3.2,n.vx+=Math.sign(r)*a*1.5})}crack(e){let t=this.letters[e];if(t.hit)return[];t.hit=!0,t.next=!1,t.inner.remove(t.mesh),t.shards=[];let n=[],s=t.g.shards.map((r,a)=>[a,Math.hypot(r.x,r.y-t.g.height/2)+Math.random()*.6]).sort((r,a)=>a[1]-r[1]).slice(0,Math.max(1,Math.floor(t.g.shards.length*.3))).map(r=>r[0]);return t.g.shards.forEach((r,a)=>{let o=new Ue(r.geo,t.mat);o.castShadow=!0,o.userData.area=r.area;let l=r.x,c=r.y-t.g.height/2,h=Math.hypot(l,c)||1;o.position.set(r.x+l/h*.05,r.y+c/h*.05,(Math.random()-.5)*.22),o.rotation.set((Math.random()-.5)*.12,(Math.random()-.5)*.16,(Math.random()-.5)*.1),t.inner.add(o),s.includes(a)?n.push(o):t.shards.push(o)}),n}release(){let e=[];return this.letters.forEach((t,n)=>{let s=t.hit?[]:this.crack(n);e.push(...s,...t.shards),t.shards=[]}),e}place(e){e&&!this.age&&this.onStart?.(),this.age+=e;let t=this.group,n=this.age,s=this.seed;this.drop>0&&(this.drop=Math.max(0,this.drop-e/.24),this.drop===0&&!this.landed&&(this.landed=!0,this.onLand?.()));let r=this.drop*this.drop,a=this.from||{y:6,s:.2},o=a.y*r,l=this.scale*(1+(a.s/this.scale-1)*r),c=-.55,h=0,d=0,u=0;switch(this.twist){case"sway":d=Math.sin(n*1.5+s)*.13,o+=Math.abs(d)*1.8*(1-r),t.position.x=Math.sin(n*1.1+s)*.8;break;case"sink":o-=Math.min(2.35+Oi,Math.max(0,n-.7)*.75)*this.scale*(1-r);break;case"spin":h=Math.sin(n*1.3+s)*.85;break;case"float":o+=(.7+Math.sin(n*1.4+s)*.35)*(1-r),u=Math.sin(n+s)*.1,d=Math.sin(n*.8)*.07;break;case"charge":{c=(-13+13*Math.min(1,n/2.6))*(1-r),o+=Math.abs(Math.sin(n*11))*.18;break}}t.position.y=o+Oi,t.position.z=c,t.rotation.set(u,h,d),t.scale.setScalar(l),e&&this.letters.forEach((f,p)=>{let _=Math.min(e,.033);f.vx+=(-f.sx*260-f.vx*15)*_,f.sx+=f.vx*_,f.vr+=(-f.rz*240-f.vr*13)*_,f.rz+=f.vr*_,f.vy+=(-f.sy*300-f.vy*16)*_,f.sy+=f.vy*_,f.f=(f.f||0)+((f.next?1:0)-(f.f||0))*Math.min(1,_*22),f.node.position.z=f.f*.45,f.node.position.x=f.x0+f.sx*.35,f.node.rotation.z=f.rz*.35,f.node.position.y=Math.max(0,f.sy)*.4+(this.twist==="hop"?Math.max(0,Math.sin(n*5+p*1.3+s))*.75:0)})}};function fm(i,e){return i.updateWorldMatrix(!0,!1),i.matrixWorld.decompose(cm,hm,um),i.removeFromParent(),i.position.copy(cm),i.quaternion.copy(hm),i.scale.copy(um),e.add(i),i}var yn=Math.random,G=(i,e)=>i+(e-i)*yn(),fe=(i=0,e=0,t=0)=>new D(i,e,t),pm=fe(0,1,0),Kc=new mt,kr=new Mn,tM=new zn,go=fe(),Fn=fe(),Br=new mt().makeScale(0,0,0),Fs=i=>i[Math.floor(yn()*i.length)],Bi=class{constructor(e,t,n,s,r={}){this.mesh=new Ki(t,n,s),this.mesh.frustumCulled=!1,this.mesh.castShadow=!!r.shadow,this.max=s,this.opt=r,this.p=Array.from({length:s},()=>({life:0})),this.i=0;for(let a=0;a<s;a++)this.mesh.setMatrixAt(a,Br),this.mesh.setColorAt(a,new Se("#fff"));if(e.add(this.mesh),r.outline){this.line=new Ki(t,new Qt({color:"#17131a",side:Gt}),s),this.line.frustumCulled=!1;for(let a=0;a<s;a++)this.line.setMatrixAt(a,Br);e.add(this.line)}}add(e,t,n={}){let s=this.p[this.i],r=this.i;return this.i=(this.i+1)%this.max,Object.assign(s,{x:e.x,y:e.y,z:e.z,vx:t.x,vy:t.y,vz:t.z,life:n.life||1,max:n.life||1,size:n.size||.1,g:n.g??14,drag:n.drag??.6,rx:yn()*6,ry:yn()*6,rz:yn()*6,wx:G(-9,9),wy:G(-9,9),wz:G(-9,9),grow:n.grow||0,floor:n.floor??!0,sway:n.sway||0,delay:n.delay||0}),n.color&&(this.mesh.setColorAt(r,iM.set(n.color).multiplyScalar(n.bright||1)),this.mesh.instanceColor.needsUpdate=!0),s}update(e){let t=this.opt;for(let n=0;n<this.max;n++){let s=this.p[n];if(s.life<=0){s.dead||(this.mesh.setMatrixAt(n,Br),this.line?.setMatrixAt(n,Br),s.dead=!0);continue}if(s.dead=!1,s.delay>0){s.delay-=e,this.mesh.setMatrixAt(n,Br),this.line?.setMatrixAt(n,Br);continue}s.life-=e;let r=Math.exp(-s.drag*e);s.vx*=r,s.vy=s.vy*r-s.g*e,s.vz*=r,s.x+=(s.vx+Math.sin(s.life*3+s.rx)*s.sway)*e,s.y+=s.vy*e,s.z+=s.vz*e,s.floor&&s.y<s.size*.5&&(s.y=s.size*.5,s.vy*=-.35,s.vx*=.6,s.vz*=.6,s.wx*=.4,s.wz*=.4);let a=Math.max(0,s.life/s.max),o=s.size*(s.grow?a>.8?(1-a)/.2*1.1:Math.pow(a/.8,.6):Math.min(1,a*4));if(t.stretch){Fn.set(s.vx,s.vy,s.vz);let l=Fn.length();kr.setFromUnitVectors(pm,Fn.normalize()),go.set(o,o*(1+l*.32),o)}else s.rx+=s.wx*e,s.ry+=s.wy*e,s.rz+=s.wz*e,kr.setFromEuler(tM.set(s.rx,s.ry,s.rz)),go.setScalar(o);Kc.compose(Fn.set(s.x,s.y,s.z),kr,go),this.mesh.setMatrixAt(n,Kc),this.line&&(go.setScalar(o+.05*Math.min(1,o*5)),Kc.compose(Fn,kr,go),this.line.setMatrixAt(n,Kc))}this.mesh.instanceMatrix.needsUpdate=!0,this.line&&(this.line.instanceMatrix.needsUpdate=!0)}},nM=()=>{let i=new Qt({toneMapped:!1});return i.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vN;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vN = normalize(mat3(instanceMatrix) * normal);`),e.fragmentShader=e.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vN;`).replace("#include <color_fragment>",`#include <color_fragment>
diffuseColor.rgb *= mix(vec3(.62,.58,.66), vec3(1.), smoothstep(.0,.08,dot(normalize(vN), vec3(-.35,.75,.55))));`)},i},iM=new Se,id=(i,e,t=1)=>{let n=new Ri;for(let s=0;s<i*2;s++){let r=s/(i*2)*Math.PI*2+.2,a=s%2?e:.7+.45*Math.abs(Math.sin(s*12.9*t));n[s?"lineTo":"moveTo"](Math.cos(r)*a,Math.sin(r)*a)}return n.closePath(),new As(n)},xo=(i,e,t,n=9,s=.09)=>{let r=[];for(let o=0;o<=n;o++){let l=o/n,c=fe().lerpVectors(i,e,l);o&&o<n&&c.add(fe(G(-t,t),G(-t,t),G(-t,t)*.5)),r.push(c)}let a=[];for(let o=0;o<n;o++){let l=r[o],c=r[o+1],h=fe().subVectors(c,l).cross(fe(0,.35,1)).normalize().multiplyScalar(s*(1-o/n*.4)),d=l.clone().add(h),u=l.clone().sub(h),f=c.clone().add(h),p=c.clone().sub(h);a.push(...d,...u,...f,...f,...u,...p)}return new Nt().setAttribute("position",new ct(a,3))},_o=class{constructor(e){this.stage=e;let t=this.scene=e.scene;this.list=[],this.bodies=[];let n=(a={})=>new Qt({toneMapped:!1,...a}),s=new on(1,1,1);this.sparks=new Bi(t,new ws(.5,1.6,4),n(),260,{stretch:!0}),this.bits=new Bi(t,s,n(),320),this.paper=new Bi(t,new on(1,.06,.6),new Et({roughness:.7}),420),this.puffs=new Bi(t,new Mr(1,2),nM(),200,{outline:!0}),this.coins=new Bi(t,new ln(1,1,.22,18),new Et({color:"#ffc53d",metalness:.7,roughness:.25,emissive:"#7a4a00"}),90,{shadow:!0}),this.drops=new Bi(t,new Mr(1,1),new Et({roughness:.15}),200,{shadow:!0}),this.amb=new Bi(t,s,n({transparent:!0,opacity:.85}),90),this.accentMat=n(),this.whiteMat=n({color:"#fff"}),this.inkMat=n({color:"#17131a"}),this.inkBack=n({color:"#17131a",side:Gt}),this.hot=n(),this.dbl=n({side:_n}),this.dblW=n({side:_n});let r={side:_n,depthTest:!1,depthWrite:!1,transparent:!0};this.topHot=n(r),this.topWhite=n({...r,color:"#fff"}),this.topInk=n({...r,color:"#17131a"}),this.stars=[id(9,.42,1),id(11,.38,1.7),id(8,.5,2.3)],this.ringGeo=new Aa(.9,1,72),this.coneGeo=new ws(1,1,20,1,!0).translate(0,-.5,0).rotateX(Math.PI/2),this.sphere=new Ra(1,32,20),this.box=s,this.ambT=0,this.sawGeo=(()=>{let a=new Ri,o=14;for(let l=0;l<o;l++){let c=l/o*6.283;a[l?"lineTo":"moveTo"](Math.cos(c)*.62,Math.sin(c)*.62),a.lineTo(Math.cos(c+.06)*.9,Math.sin(c+.06)*.9)}return a.closePath(),new Ci(a,{depth:.1,bevelEnabled:!1})})()}setWorld(e){this.world=e,this.accentMat.color.set(e.accent),this.hot.color.set(e.accent).multiplyScalar(1.7),this.dbl.color.copy(this.hot.color),this.topHot.color.set(e.accent).multiplyScalar(1.15),this.dblW.color.set("#fff").multiplyScalar(1.6),this.colors=e.confetti}add(e,t,n){let s={t:0,dur:e,step:t,end:n};return this.list.push(s),t(0,0),s}mesh(e,t,n,s=1){let r=new Ue(e,t);return n&&r.position.copy(n),typeof s=="number"&&r.scale.setScalar(s),this.scene.add(r),r}get heat(){return this.stage.heat}sparkBurst(e,t,n=9,s=this.world.accent,r=2){for(let a=0;a<t;a++){let o=yn()*6.283,l=G(-.3,1);this.sparks.add(e,fe(Math.cos(o)*n*G(.5,1.2),l*n,Math.sin(o)*n*.4+2),{life:G(.2,.5),size:G(.05,.11),color:yn()<.35?"#fff":s,bright:r,g:10,drag:2.5,floor:!1})}}smoke(e,t,n=.5,s=1.6){let r=this.stage.dark>.3||this.heat>2.4?"#d9cfd6":"#fffdf6";for(let a=0;a<t;a++)this.puffs.add(fe(e.x+G(-1,1)*s,G(.1,.5),e.z+G(.2,1.1)),fe(G(-2,2)*s,G(.4,2.2),G(-.4,1.4)),{life:G(.45,.95),size:n*G(.5,1.15),g:-.6,drag:4.5,grow:1,color:r,delay:yn()*.06})}confetti(e,t,n=10){for(let s=0;s<t;s++)this.paper.add(e,fe(G(-1,1)*n,G(.3,1.2)*n,G(-.3,.9)*n*.7),{life:G(1.4,3),size:G(.12,.24),g:9,drag:1.7,color:Fs(this.colors),sway:1.2})}coinBurst(e,t){for(let n=0;n<t;n++)this.coins.add(fe(e.x+G(-2,2),e.y+G(-.5,.5),e.z+.6),fe(G(-4,4),G(6,11),G(0,5)),{life:G(1.1,1.8),size:G(.17,.24),g:22,drag:.4})}ring(e,t,n=.5,s=this.dbl,r=!0){let a=this.mesh(this.ringGeo,s,e);r?(a.rotation.x=-Math.PI/2,a.position.y=.04):a.quaternion.copy(this.stage.camera.quaternion),this.add(n,o=>{let l=t*(1-Math.pow(1-o,3));a.scale.set(l,l,1),a.visible=o<.55||Math.floor(o*30)%2===0},()=>a.removeFromParent())}star(e,t,n=.16){let s=new Tt,r=Fs(this.stars),a=yn()*6;s.position.copy(e),s.position.z+=.9,s.quaternion.copy(this.stage.camera.quaternion),s.rotateZ(a),[[this.inkMat,1.16,0],[this.accentMat,1,.02],[this.whiteMat,.52,.04]].forEach(([o,l,c])=>{let h=new Ue(r,o);h.scale.setScalar(l),h.position.z=c,s.add(h)}),this.scene.add(s),this.add(n,o=>{let l=t*(o<.3?.5+o/.3*.6:1.1*(1-(o-.3)/.7));s.scale.setScalar(Math.max(.001,l))},()=>s.removeFromParent())}body(e,t,n,s={}){fm(e,this.scene),(e.userData.area||0)<.45&&(e.castShadow=!1),this.bodies.push({m:e,v:t,w:n,life:s.life??G(1.3,2)/(1+this.heat*.3),s:e.scale.clone(),size:Math.sqrt(e.userData.area||.3)*.32*e.scale.x,mode:s.mode||"fall",g:s.g??26,t:0,...s}),this.bodies.length>170&&this.bodies.slice(0,this.bodies.length-170).forEach(r=>{r.life=Math.min(r.life,.12)})}popCap(e){e&&(e.userData.area=1,this.body(e,fe(G(-4,4),G(5,6.5),G(2,4)),fe(G(-7,7),G(-5,5),G(-9,9)),{life:.7,cap:!0}))}bigNumber(e){let t=document.createElement("canvas");t.width=1024,t.height=512;let n=t.getContext("2d");n.font="900 400px Archivo",n.fontStretch="expanded",n.textAlign="center",n.textBaseline="middle",n.lineJoin="round";let s=n.measureText(e).width,r=Math.min(1,860/s);n.setTransform(r,0,0,r,512,276),[["#17131a",90],["#ffffff",58],["#17131a",26]].forEach(([l,c])=>{n.strokeStyle=l,n.lineWidth=c,n.strokeText(e,0,0)}),n.fillStyle=this.world.accent,n.fillText(e,0,0);let a=new Ei(t);a.colorSpace=$t;let o=this.mesh(new Sn(11,5.5),new Qt({map:a,transparent:!0,depthWrite:!1}),fe(0,4.5,-2.4));this.add(1.15,l=>{let c=l<.16?l/.16:1,h=l>.72?(l-.72)/.28:0;o.scale.setScalar(.46*Math.max(.001,(.3+.9*c+(l<.24?.12*Math.sin(c*3.1):0))*(1+h*.25))),o.rotation.z=-.05+Math.sin(l*30)*.02*(1-l),o.material.opacity=1-h},()=>{o.removeFromParent(),a.dispose(),o.material.dispose(),o.geometry.dispose()})}impact(e,t,n){let s=e.center(t),r=e.scale,a=e.crack(t),o=1+this.heat*.18;e.nudge(t,.9*o);for(let l of a)this.body(l,fe(n.x*2+G(-2.5,2.5),G(1,4.5)*o,G(-3,2)),fe(G(-9,9),G(-9,9),G(-9,9)),{life:G(.65,1)});return this.star(s,1.35*Math.max(.6,r),.14),this.sparkBurst(s,7+Math.floor(this.heat*3),9*o),this.ring(s,2*o,.38),this.stage.flash(s,this.world.accent,55+this.heat*15),this.stage.hit(.17+this.heat*.035,.12),s}keyRing(e){let t=this.mesh(this.ringGeo,this.dbl,e);t.rotation.x=-Math.PI/2,t.position.y+=.12,this.add(.26,n=>{let s=.5+1.1*(1-(1-n)*(1-n));t.scale.set(s,s,1),t.visible=n<.6||Math.floor(n*26)%2===0},()=>t.removeFromParent())}strike(e,{from:t,aim:n,glyph:s,land:r}){let a=this[`strike_${e}`]||this.strike_comet,o=n();this.keyRing(t);for(let l=0;l<5;l++)this.bits.add(t,fe(G(-4,4),G(2,6),G(-3,3)),{life:G(.25,.5),size:G(.07,.14),color:this.world.accent,bright:1.4});a.call(this,t,n,s,()=>r(fe().subVectors(o,t).normalize()))}fly(e,t,n,s,r){let a=n(0).clone(),o=fe();t.position.copy(a),this.add(e,(l,c)=>{o.copy(n(l)),t.position.copy(o),r?.(l,c,o,a),a.copy(o)},()=>{t.removeFromParent(),s()})}strike_comet(e,t,n,s){let r=new Tt,a=new Tt,o=new Ue(n.thin,this.topHot),l=new Ue(n.fat,this.topInk);o.renderOrder=23,l.renderOrder=22,a.add(o,l),a.scale.setScalar(.5),r.add(a);let c=new Tt,h=new Ue(this.coneGeo,this.topHot),d=new Ue(this.coneGeo,this.topWhite);h.renderOrder=20,d.renderOrder=21,c.add(h,d),r.add(c),this.scene.add(r),a.quaternion.copy(this.stage.camera.quaternion),a.rotateZ(G(-.4,.4));let u=G(-5,5);this.fly(.095,r,f=>fe().lerpVectors(e,t(),f),s,(f,p)=>{let _=fe().subVectors(t(),e).normalize();c.quaternion.setFromUnitVectors(fe(0,0,1),_),h.scale.set(.42,.42,.4+2.6*f),d.scale.set(.2,.2,.3+2.1*f),c.position.copy(_).multiplyScalar(-.35),a.rotateZ(u*p)})}strike_paint(e,t,n,s){let r=Fs(this.colors),a=this.mesh(this.sphere,new Et({color:r,roughness:.15}),e,.38);a.castShadow=!0,this.fly(.11,a,o=>{let l=fe().lerpVectors(e,t(),o);return l.y+=Math.sin(o*3.14)*.9,l},()=>{let o=t();a.material.dispose();for(let l=0;l<16;l++)this.drops.add(o,fe(G(-6,6),G(0,8),G(0,6)),{life:G(.7,1.6),size:G(.06,.22),color:r,g:24});s()},o=>{a.scale.set(.34,.34,.34).multiplyScalar(1+Math.sin(o*20)*.15)})}arcs(e,t){this.arcMat||=new Qt({toneMapped:!1,side:_n}),this.arcMat.color.set(t).multiplyScalar(2.4);let n=[0,1,2].map(s=>this.mesh(xo(e,fe(e.x+G(.9,2.4)*(s===0?-1:s===1?1:G(-.6,.6)),e.y+.05,e.z+G(-.9,.9)),.3,6,.045),s?this.arcMat:this.dblW));this.add(.16,()=>{n.forEach(s=>{s.visible=yn()>.3})},()=>n.forEach(s=>{s.removeFromParent(),s.geometry.dispose()}))}strike_bolt(e,t,n,s){let r=[0,1,2].map(l=>this.mesh(xo(e,t(),.55,10,l?.04:.1),l?this.dbl:this.dblW)),a=fe(t().x+G(-2,2),8,-1);r.push(this.mesh(xo(a,t(),.8,9,.07),this.dbl)),this.stage.flash(e,this.world.accent,90);let o=!1;this.add(.15,l=>{r.forEach((c,h)=>{c.visible=yn()>.25||h===0}),l>.25&&!o&&(o=!0,s())},()=>{r.forEach(l=>{l.removeFromParent(),l.geometry.dispose()}),o||s()})}strike_saw(e,t,n,s){let r=this.mesh(this.sawGeo,new Et({color:"#e8ecf2",metalness:.9,roughness:.25,emissive:this.world.accent,emissiveIntensity:.35}),e,.85),a=yn()<.5?-1:1;r.castShadow=!0,this.fly(.13,r,o=>{let l=fe().lerpVectors(e,t(),o);return l.x+=Math.sin(o*3.14)*1.7*a,l.y+=Math.sin(o*3.14)*.4,l},()=>{this.sparkBurst(t(),14,13,"#ffe08a",2.4);let o=fe(a*-14,5,3);this.add(.4,(l,c)=>{r.position.addScaledVector(o,c),r.rotation.z+=40*c,r.parent||this.scene.add(r)},()=>{r.removeFromParent(),r.material.dispose()}),s()},(o,l)=>{r.rotation.z+=45*l})}strike_rocket(e,t,n,s){let r=new Tt,a=new Et({color:"#fff",roughness:.4}),o=new Et({color:this.world.accent,roughness:.4}),l=new Ue(this._rb||=new ln(.17,.17,.6,14).rotateX(Math.PI/2),a),c=new Ue(this._rn||=new ws(.17,.34,14).rotateX(Math.PI/2).translate(0,0,.47),o),h=new Ue(this._rf||=new on(.62,.05,.24).translate(0,0,-.24),o);r.add(l,c,h),this.scene.add(r),this.fly(.17,r,d=>{let u=t(),f=1-d,p=(e.x+u.x)/2;return fe(f*f*e.x+2*f*d*p+d*d*u.x,f*f*e.y+2*f*d*8.6+d*d*(u.y+.7),f*f*e.z+2*f*d*.8+d*d*u.z)},()=>{let d=t();this.smoke(d,3,.36,.5),this.sparkBurst(d,12,12),this.stage.hit(.1),a.dispose(),o.dispose(),s()},(d,u,f,p)=>{let _=fe().subVectors(f,p);_.lengthSq()>1e-6&&r.quaternion.setFromUnitVectors(fe(0,0,1),_.normalize()),this.puffs.add(f,fe(G(-.5,.5),G(-.5,.5),0),{life:.35,size:G(.1,.2),g:0,grow:1,floor:!1,color:"#fffdf6"})})}strike_hammer(e,t,n,s){let r=new Tt,a=new Et({color:"#c98a4b",roughness:.7}),o=new Et({color:this.world.accent,roughness:.35}),l=new Ue(this._hh||=new ln(.13,.17,3,12).translate(0,1.5,0),a),c=new Ue(this._hk||=new ln(.72,.72,1.7,22).rotateX(Math.PI/2).translate(0,3,0),o);r.add(l,c),r.traverse(f=>{f.castShadow=!0}),this.scene.add(r);let h=t(),d=h.x>0?1:-1;r.position.set(h.x+d*.2,h.y-1.1,h.z+3.5);let u=!1;this.add(.3,f=>{let p=Math.min(1,f/.36);r.rotation.set(.9-2.25*p*p+(f>.36?(f-.36)*1.5:0),0,d*.12),r.scale.setScalar(f<.12?.5+f*4.2:f>.75?Math.max(.01,(1-f)*4):1),f>=.36&&!u&&(u=!0,this.stage.hit(.14,.2),this.smoke(t(),2,.3,.6),s())},()=>{r.removeFromParent(),a.dispose(),o.dispose(),u||s()})}strike_laser(e,t,n,s){let r=new Tt,a=new Ue(this._lg||=new ln(1,1,1,12,1,!0).translate(0,.5,0),this.dblW),o=new Ue(this._lg,new Qt({color:this.hot.color,transparent:!0,opacity:.5,depthWrite:!1,toneMapped:!1}));r.add(a,o),this.scene.add(r),r.position.copy(e);let l=!1,c=.9;this.add(.17,h=>{let d=t();d.y+=c*(1-h*2);let u=fe().subVectors(d,e),f=u.length();r.quaternion.setFromUnitVectors(pm,u.normalize());let p=Math.sin(Math.min(1,h*1.4)*3.14)*.9+.12;a.scale.set(.06*p,f,.06*p),o.scale.set(.2*p,f,.2*p),this.sparks.add(d,fe(G(-7,7),G(0,8),G(2,7)),{life:.3,size:.07,color:"#fff",bright:2,floor:!1}),h>.35&&!l&&(l=!0,s())},()=>{r.removeFromParent(),o.material.dispose(),l||s()})}strike_pixel(e,t,n,s){let a=Array.from({length:16},(l,c)=>{let h=this.mesh(this.box,c%3?this.hot:this.whiteMat,e,G(.12,.26));return h.userData={d:c/16*.45,o:fe(G(-1.4,1.4),G(-.6,1.6),G(-.6,.8))},h}),o=!1;this.add(.17,l=>{let c=t();a.forEach(h=>{let d=Tn.clamp((l-h.userData.d)/.55,0,1);h.position.lerpVectors(e,c,d).addScaledVector(h.userData.o,Math.sin(d*3.14)),h.position.set(Math.round(h.position.x*5)/5,Math.round(h.position.y*5)/5,Math.round(h.position.z*5)/5),h.visible=d<1}),l>.55&&!o&&(o=!0,s())},()=>{a.forEach(l=>l.removeFromParent()),o||s()})}finish(e,t,{gold:n}={}){let s=fe();t.group.updateWorldMatrix(!0,!0),t.letters.forEach((l,c)=>s.add(t.center(c))),s.divideScalar(t.letters.length);let r=Math.min(6.5,t.letters.length*1.1),a=t.release();(this[`finish_${e}`]||this.finish_slam).call(this,a,s,r),t.group.removeFromParent();let o=this.heat;return this.stage.hit(.42+o*.09,.55),this.stage.lines(.65+o*.12),this.stage.flash(s,this.world.accent,120),n&&(this.coinBurst(s,34),this.stage.flash(s,"#ffd21f",200)),o>1.6&&this.confetti(s,Math.floor(o*9),9),s}tumble(e,t,n){for(let s of e){s.getWorldPosition(Fn);let r=fe(Fn.x-t.x,Fn.y-t.y,Fn.z);this.body(s,n(r,Fn),fe(G(-5,5),G(-5,5),G(-5,5)))}}finish_slam(e,t,n){this.tumble(e,t,s=>fe(s.x*G(.3,1.1),G(-6,1.5),G(-.8,2.6))),this.ring(t,9,.6),this.ring(t,6,.42,this.dblW),this.star(t,2.4,.15),this.smoke(t,14-Math.floor(this.heat*2),.56-this.heat*.04,n*.65),this.sparkBurst(t,22,14)}finish_blast(e,t,n){this.tumble(e,t,s=>s.normalize().multiplyScalar(G(9,17)).add(fe(0,5,G(3,13)))),this.star(t,5.2,.26),this.ring(t,12,.6),this.ring(t,7,.4,this.dblW,!1),this.sparkBurst(t,46,20),this.smoke(t,14,.8,n*.5),this.stage.hit(.25,.4),this.stage.white(.7)}finish_float(e,t,n){for(let s of e)this.body(s,fe(G(-1.2,1.2),G(.8,3),G(-.4,1.6)),fe(G(-1.6,1.6),G(-1.6,1.6),G(-1.6,1.6)),{g:-3.4,life:G(1.1,1.8)});this.ring(t,7,.9),this.ring(fe(t.x,0,t.z),4,1.2,this.dblW);for(let s=0;s<26;s++)this.bits.add(fe(t.x+G(-n,n),.1,G(-1,1.5)),fe(0,G(1,5),0),{g:-2,life:G(.6,1.4),size:G(.04,.1),color:this.world.accent,bright:1.8})}finish_party(e,t,n){let s=e.filter((r,a)=>a%3===0);e.forEach((r,a)=>{r.getWorldPosition(Fn);let o=Fn.clone();this.confetti(o,4,8),a%3&&r.removeFromParent()}),this.tumble(s,t,r=>fe(r.x*2,G(4,9),G(0,5))),this.star(t,3.2,.2),this.ring(t,8,.5),this.confetti(fe(-6.5,.5,1),34,14),this.confetti(fe(6.5,.5,1),34,14)}finish_freeze(e,t,n){let s=this._ice||=new Et({color:"#bfeaff",roughness:.05,metalness:.1,emissive:"#2f8fd0",emissiveIntensity:.55});for(let r of e)r.material=s,this.body(r,fe(),fe(),{hold:.17,then:()=>[fe(G(-3,3),G(-2,5),G(-1,5)),fe(G(-9,9),G(-9,9),G(-9,9))],life:G(1.2,1.9)});this.stage.flash(t,"#8fdcff",160),this.add(.17,()=>{},()=>{this.star(fe(t.x,t.y+.6,-3),3.4,.18),this.sparkBurst(t,40,16,"#bfeaff"),this.ring(t,9,.5,this.dblW);for(let r=0;r<40;r++)this.bits.add(fe(t.x+G(-n,n),G(.3,3),.4),fe(G(-5,5),G(1,7),G(0,5)),{life:G(.5,1.2),size:G(.05,.14),color:"#dff6ff",bright:1.2});this.stage.hit(.35),this.onShatter?.()})}finish_overload(e,t,n){let s=e.map(a=>a.getWorldPosition(new D)),r=[];for(let a=0;a<9;a++)r.push(this.mesh(xo(Fs(s),Fs(s),.5,7,.06),a%2?this.dbl:this.dblW));for(let a of e){let o=fe(a.position.x,0,0);a.getWorldPosition(o),o.sub(t),this.body(a,fe(),fe(),{hold:.13,then:()=>[fe(o.x*G(2,4.5)+G(-3,3),o.y*3+G(2,9),G(-3,4)),fe(G(-12,12),G(-12,12),G(-12,12))],life:G(1,1.6)})}this.stage.flash(t,this.world.accent,170),this.add(.13,()=>{r.forEach(a=>{a.visible=yn()>.35})},()=>{r.forEach(o=>{o.removeFromParent(),o.geometry.dispose()}),this.star(fe(t.x,t.y+.6,-3),3.6,.2),this.sparkBurst(t,50,19),this.sparkBurst(t,20,12,"#fff",2.6),this.ring(t,11,.55),this.ring(t,7,.4,this.dblW),this.stage.white(.4),this.stage.hit(.35,.3);let a=[-1,0,1].map(o=>this.mesh(xo(fe(t.x+o*n*.9+G(-1,1),10,-4),fe(t.x+o*n*.7,.1,-3),1.2,12,.11),o?this.dbl:this.dblW));this.add(.3,o=>{a.forEach((l,c)=>{l.visible=o<.25+c*.12||o>.55&&o<.7+c*.05})},()=>a.forEach(o=>{o.removeFromParent(),o.geometry.dispose()}))})}finish_twister(e,t,n){for(let s of e)this.body(s,fe(),fe(G(-7,7),G(-7,7),G(-7,7)),{mode:"twist",c:t.clone(),a0:yn()*6.28,life:G(1,1.5)});for(let s=0;s<5;s++)this.add(.12+s*.13,()=>{},()=>this.ring(t,2+s*1.4,.5,s%2?this.dblW:this.dbl));this.smoke(t,14,.5,2.4)}finish_hole(e,t,n){let s=fe(t.x,2.9+Oi,-2.6),r=new Tt,a=new Ue(this.sphere,this.inkMat),o=new Ue(this.ringGeo,this.dbl),l=new Ue(this.ringGeo,this.dblW);r.add(a,o,l),r.position.copy(s),this.scene.add(r),o.scale.setScalar(1.6),l.scale.setScalar(1.3);for(let c of e)this.body(c,fe(G(-3,3),G(-1,4),G(-2,3)),fe(G(-9,9),G(-9,9),G(-9,9)),{mode:"suck",c:s,life:.62});this.add(.62,c=>{r.scale.setScalar(c<.2?c*4.5:c>.85?Math.max(.01,.9*(1-(c-.85)/.15)):.9+Math.sin(c*40)*.05),o.rotation.set(1.2,c*9,0),l.rotation.set(1.3,-c*12,.4),this.sparks.add(fe(s.x+G(-5,5),s.y+G(-2,3),s.z+G(-2,2)),fe(G(-1,1),G(-1,1),0),{life:.2,size:.05,g:0,color:this.world.accent,bright:2,floor:!1})},()=>{r.removeFromParent(),this.ring(s,11,.5,this.dbl,!1),this.ring(s,14,.7),this.star(s,2.4,.2),this.sparkBurst(s,40,18),this.stage.hit(.4,.3),this.stage.white(.6),this.onShatter?.()})}finish_fireworks(e,t,n){e.forEach((s,r)=>{let a=G(.28,.75),o=Fs(this.colors);this.body(s,fe(G(-5,5),G(9,15),G(-2,3)),fe(G(-9,9),G(-9,9),G(-9,9)),{g:12,life:a,gone:l=>{if(r%2)return;let c=l.m.position;for(let h=0;h<9;h++){let d=h/9*6.283,u=G(4,7);this.sparks.add(c,fe(Math.cos(d)*u,Math.sin(d)*u,G(-1,1)),{life:G(.35,.6),size:.08,color:o,bright:2.2,g:7,drag:2,floor:!1})}r%6===1&&this.stage.flash(c,o,70)}})}),this.ring(t,9,.5),this.smoke(t,14,.5,n*.6),this.star(t,2.8,.2)}ambient(e){let t=this.world?.ambient;if(!t)return;this.ambT+=e;let n=this.stage.calm?.35:1,s={snow:.09,embers:.08,bubbles:.16,petals:.22,sprinkles:.25,scraps:.35,pixels:.2,dust:.2,sparks:.09}[t]/n;if(this.ambT<s)return;this.ambT=0;let r=G(-11,11),a=G(-6,3),o=["embers","bubbles","pixels","sparks"].includes(t),l=fe(r,o?0:G(7,9),a),c={snow:["#fff"],embers:["#ff8a1f","#ffd21f"],bubbles:["#dffcff"],petals:["#ffb3c7","#ffd9e3"],sprinkles:this.colors,scraps:["#fff","#1d1d1f"],pixels:["#19f0ff","#ff2bd6"],dust:[this.world.accent],sparks:[this.world.accent,this.world.core]}[t];t==="dust"&&l.set(r,G(.5,7),a),this.amb.add(l,fe(G(-.4,.4),o?G(.8,2.2):t==="dust"?.1:G(-1.4,-.6),0),{life:t==="dust"?4:7,size:t==="bubbles"||t==="petals"?G(.08,.17):G(.04,.1),g:0,drag:0,color:Fs(c),bright:t==="embers"||t==="sparks"?1.8:1,sway:.7,floor:!1})}update(e){for(let t=this.list.length-1;t>=0;t--){let n=this.list[t];n.t+=e;let s=Math.min(1,n.t/n.dur);n.step(s,e),s>=1&&(this.list.splice(t,1),n.end?.())}for(let t=this.bodies.length-1;t>=0;t--){let n=this.bodies[t],s=n.m;if(n.t+=e,n.hold>0){n.hold-=e,n.hold<=0&&([n.v,n.w]=n.then());continue}if(n.life-=e,n.mode==="suck"){let a=fe().subVectors(n.c,s.position),o=a.length()+.01;n.v.addScaledVector(a.divideScalar(o),e*95).multiplyScalar(Math.exp(-2.2*e)),n.v.add(fe(-a.y,a.x,0).multiplyScalar(e*30));let l=Math.min(1,o/1.5,Math.max(0,n.life)*5);s.scale.copy(n.s).multiplyScalar(Math.max(.01,l))}else if(n.mode==="twist"){let a=n.a0+n.t*11,o=.6+n.t*2.6;n.v.set((n.c.x+Math.cos(a)*o-s.position.x)*9,1.5+n.t*7,(Math.sin(a)*o*.7-s.position.z)*9)}else n.v.y-=n.g*e,n.cap&&(n.v.z+=9*e);s.position.addScaledVector(n.v,e),n.back&&s.position.z<n.back&&(s.position.z=n.back,n.v.z=0,n.back=0);let r=n.w.length();r>.01&&(kr.setFromAxisAngle(Fn.copy(n.w).divideScalar(r),r*e),s.quaternion.premultiply(kr)),s.position.y<n.size&&n.g>0&&n.mode==="fall"&&!n.cap&&(s.position.y=n.size,n.v.y<-5&&yn()<.12&&this.puffs.add(s.position,fe(G(-1,1),.6,.5),{life:.4,size:.18,g:0,grow:1,color:"#fffdf6"}),n.v.y*=-.28,n.v.x*=.72,n.v.z*=.72,n.w.multiplyScalar(.6),s.position.z>1.2&&(n.v.z=Math.min(n.v.z,.2))),n.life<.25&&n.mode!=="suck"&&s.scale.copy(n.s).multiplyScalar(Math.max(.01,n.life/.25)),n.life<=0&&(n.gone?.(n),s.removeFromParent(),n.cap&&s.children[0].material.dispose(),this.bodies.splice(t,1))}this.ambient(e);for(let t of[this.sparks,this.bits,this.paper,this.puffs,this.coins,this.drops,this.amb])t.update(e)}part(){for(let e of this.bodies)if(!(e.cap||e.mode==="suck")){if(e.hold>0){let t=e.then;e.then=()=>{let[n,s]=t();return n.z=-G(20,30),[n,s]};continue}e.mode==="twist"?e.c.z=-4.5:(e.v.z=-G(20,30),e.v.y=Math.max(e.v.y,G(0,5)),e.back=-G(3,5.5))}for(let e of this.puffs.p)e.life>0&&(e.vz=-14)}sweep(){for(let e of this.bodies)e.cap||(e.hold=0,e.life=Math.min(e.life,G(.16,.32)),e.mode!=="suck"&&(e.mode="blown",e.g=6,e.v.set(e.v.x*.5+Math.sign(e.m.position.x)*G(1,5),G(0,3),-G(16,26))));for(let e of this.puffs.p)e.life>.12&&!(e.delay>0)?(e.max*=.12/e.life,e.life=.12):e.delay>0&&(e.life=e.delay=0)}clear(){for(let e of this.bodies)e.life=Math.min(e.life,.2)}},jc=class{constructor(e){this.group=new Tt;let t=document.createElement("canvas");t.width=1024,t.height=128;let n=t.getContext("2d");n.fillStyle="#17131a",n.fillRect(0,0,1024,128),n.fillStyle="#ffcf1f";for(let c=-2;c<18;c+=2)n.beginPath(),n.moveTo(c*64,128),n.lineTo(c*64+64,128),n.lineTo(c*64+128,0),n.lineTo(c*64+64,0),n.fill();let s=new Ei(t);s.colorSpace=$t;let r=new Et({color:"#5b6070",roughness:.45,metalness:.5}),a=new Et({map:s,roughness:.6});this.hz=a;let o=new Ue(new on(15.5,1.5,3),r);o.position.y=1.55;let l=new Ue(new on(15.9,.8,3.2),[r,r,r,r,a,r]);l.position.y=.4,this.group.add(o,l);for(let c of[-5,0,5]){let h=new Ue(new ln(.55,.55,9,20),r);h.position.set(c,6.6,-.2),this.group.add(h)}this.group.traverse(c=>{c.castShadow=c.isMesh}),this.group.position.y=14,this.group.visible=!1,e.add(this.group),this.on=!1,this.v=0,this.top=sM}show(e){this.on=e,e&&(this.group.visible=!0)}update(e,t,n){let s=this.group;if(!this.on){s.position.y+=e*16,s.position.y>13&&(s.visible=!1);return}let r=this.top+.12+t*3.1+(t<.3?Math.sin(n*55)*.035:0);for(let a=e;a>0;a-=1/60){let o=Math.min(a,.016666666666666666);this.v+=((r-s.position.y)*170-this.v*17)*o,s.position.y+=this.v*o}}smash(e){this.on=!1;let t=this.group.position;for(let n=0;n<26;n++){let s=new Ue(e.box,n%3?this.group.children[0].material:this.hz);s.position.set(G(-7,7),t.y+G(0,2),G(-1,1.5)),s.scale.set(G(.4,1.4),G(.3,.9),G(.4,1)),s.castShadow=!0,s.userData.area=1,e.scene.add(s),e.body(s,fe(G(-8,8),G(0,10),G(-2,6)),fe(G(-6,6),G(-6,6),G(-6,6)),{life:G(1.6,2.6)})}this.group.visible=!1,t.y=14}},sM=3.15+Oi;var mm={minor:[0,3,5,7,10],major:[0,2,4,7,9],dorian:[0,2,3,7,9],penta:[0,2,5,7,10],lydian:[0,2,4,6,9]},bn=i=>440*Math.pow(2,(i-69)/12),rM=Object.fromEntries(["QWERTYUIOP","ASDFGHJKL","ZXCVBNM"].flatMap((i,e)=>[...i].map((t,n)=>[t,[e,n]]))),Qc=class{constructor(){this.ctx=null,this.sfx=.8,this.music=.45,this.heat=0,this.gain=1,this.world={root:45,scale:"minor",bpm:104},this.playing=!1,this.step=0,this.note=0,this.muted=!1,this.hidden=!1}unlock(){if(this.ctx){this.ctx.state==="suspended"&&!this.hidden&&this.ctx.resume();return}let e=window.AudioContext||window.webkitAudioContext;if(!e)return;let t=this.ctx=new e({latencyHint:"interactive"});this.master=t.createDynamicsCompressor(),this.master.threshold.value=-14,this.master.ratio.value=5,this.master.attack.value=.002,this.master.release.value=.12,this.master.connect(t.destination),this.out=t.createGain(),this.out.connect(this.master),this.mus=t.createGain(),this.duck=t.createGain(),this.mus.connect(this.duck).connect(this.master);let n=t.createBuffer(1,t.sampleRate,t.sampleRate),s=n.getChannelData(0);for(let o=0;o<s.length;o++)s[o]=Math.random()*2-1;this.noiseBuf=n;let r=t.createBuffer(2,t.sampleRate*.9,t.sampleRate);for(let o=0;o<2;o++){let l=r.getChannelData(o);for(let c=0;c<l.length;c++)l[c]=(Math.random()*2-1)*Math.pow(1-c/l.length,3.2)}this.verb=t.createConvolver(),this.verb.buffer=r;let a=t.createGain();a.gain.value=.3,this.verb.connect(a).connect(this.out),this.volumes(this.sfx,this.music),this.next=t.currentTime+.1,this.timer=setInterval(()=>this.schedule(),25)}volumes(e,t){if(this.sfx=e,this.music=t,this.ctx){let n=this.ctx.currentTime;this.out.gain.setTargetAtTime(e*e*1.1,n,.02),this.mus.gain.setTargetAtTime(t*t*.9,n,.05)}}hush(e){this.hidden=e,this.ctx&&(e?this.ctx.suspend():this.ctx.resume())}tone(e,t,n,s,r,{at:a=0,attack:o=.001,dest:l=this.out,wet:c=0,lp:h=0}={}){r*=this.gain;let d=this.ctx,u=d.currentTime+a,f=d.createOscillator(),p=d.createGain();f.type=e,f.frequency.setValueAtTime(Math.max(20,t),u),n!==t&&f.frequency.exponentialRampToValueAtTime(Math.max(20,n),u+s),p.gain.setValueAtTime(1e-4,u),p.gain.linearRampToValueAtTime(r,u+o),p.gain.exponentialRampToValueAtTime(1e-4,u+o+s);let _=f;if(h){let m=d.createBiquadFilter();m.type="lowpass",m.frequency.value=h,f.connect(m),_=m}if(_.connect(p),p.connect(l),c){let m=d.createGain();m.gain.value=c,p.connect(m).connect(this.verb)}f.start(u),f.stop(u+o+s+.02)}noise(e,t,n,s,r,{at:a=0,to:o=0,dest:l=this.out,wet:c=0}={}){r*=this.gain;let h=this.ctx,d=h.currentTime+a,u=h.createBufferSource(),f=h.createBiquadFilter(),p=h.createGain();if(u.buffer=this.noiseBuf,f.type=e,f.frequency.setValueAtTime(t,d),o&&f.frequency.exponentialRampToValueAtTime(o,d+s),f.Q.value=n,p.gain.setValueAtTime(r,d),p.gain.exponentialRampToValueAtTime(1e-4,d+s),u.connect(f).connect(p),p.connect(l),c){let _=h.createGain();_.gain.value=c,p.connect(_).connect(this.verb)}u.start(d,Math.random()*.8,s+.02)}get ok(){return this.ctx&&!this.muted&&this.ctx.state==="running"}degree(e,t=0){let n=mm[this.world.scale]||mm.minor;return this.world.root+t*12+n[(e%5+5)%5]+12*Math.floor(e/5)}key(e,t,n=0){if(!this.ok)return;let s=.94+Math.random()*.12,[r,a]=rM[t]||[2,4],o=this.note++;switch(this.gain={clicky:2,kalimba:1.7,arcade:1.9,choir:2,marble:1.5,bubble:1.2,tesla:1.2}[e]||1,e){case"clicky":this.noise("bandpass",4200*s,3,.012,.9),this.tone("square",2600*s,1900,.008,.12),this.noise("bandpass",1500*s,1.4,.04,.55,{at:.012}),this.tone("triangle",260*s,150,.05,.4,{at:.012}),this.noise("bandpass",5200*s,4,.01,.4,{at:.075});break;case"typewriter":this.noise("highpass",2500,.7,.02,.6),this.noise("bandpass",900*s,2,.06,.95,{at:.006}),this.tone("triangle",520*s,180,.05,.45),this.tone("sine",2100*s,2050,.09,.07);break;case"bubble":{let l=260+a*34+r*30;this.tone("sine",l*s,l*3.6,.06,.75,{wet:.2}),this.noise("bandpass",2400,2,.012,.3,{at:.045});break}case"kalimba":{let l=[0,2,4,5,7,5,4,2,1,3,5,6,8,6,5,3][o%16],c=bn(this.degree(l,2));this.tone("sine",c,c,.6,.42,{wet:.5}),this.tone("sine",c*3.01,c*3,.12,.11),this.noise("bandpass",1800,2,.02,.28);break}case"drums":r===2?(this.tone("sine",170*s,46,.17,1),this.noise("lowpass",1800,.7,.012,.5)):r===1?(this.noise("bandpass",1900,.7,.11,.75,{wet:.2}),this.tone("triangle",215*s,150,.07,.5)):(this.noise("highpass",7500,.8,a>6?.18:.045,.6),this.tone("triangle",230,140,.03,.22));break;case"arcade":{let l=bn(this.degree(a+(2-r)*2,2));this.tone("square",l,l,.05,.2),this.tone("square",l*1.5,l*1.5,.06,.16,{at:.04}),this.noise("highpass",5e3,.5,.015,.2);break}case"tesla":{let l=bn(this.degree(a+(2-r),1));this.tone("sine",190*s,70,.07,.75),this.tone("sawtooth",l,l*.99,.09,.2,{lp:2600,wet:.2}),this.tone("square",2400*s,180,.045,.12),this.noise("highpass",5200,.7,.012,.55);for(let c=0;c<4;c++)this.noise("bandpass",3e3+Math.random()*4e3,3,.008+Math.random()*.01,.6-c*.1,{at:.012+c*.016+Math.random()*.01});break}case"marble":{let l=(1500+a*130+r*170)*s;this.tone("sine",l,l*.985,.11,.34,{wet:.3}),this.tone("sine",l*2.76,l*2.7,.045,.17),this.noise("bandpass",750,2.4,.04,.7);break}case"choir":{let l=bn(this.degree([0,2,4,2,5,4,7,5][o%8],2));for(let[c,h]of[[1,.15],[1.006,.12],[.995,.12],[2.01,.04]])this.tone("sawtooth",l*c*.97,l*c,.3,h,{attack:.018,lp:1500,wet:.45});this.noise("bandpass",1500,2,.02,.22);break}default:this.tone("sine",205*s,88,.07,.95),this.noise("bandpass",1350*s,1.1,.026,.75),this.noise("lowpass",480,.8,.055,.7),this.tone("triangle",410*s,330,.03,.18),this.noise("bandpass",2300*s,2,.014,.17,{at:.085})}this.gain=1}hit(e,t){if(!this.ok)return;let n=.9+Math.random()*.2,s=bn(this.degree(Math.min(14,e%15),2));this.noise("bandpass",2600*n,.8,.05,.5),this.noise("highpass",5200,.6,.02,.32,{at:.018}),this.noise("bandpass",1100*n,1.2,.07,.4,{at:.03}),this.tone("triangle",165*n,62,.09,.55),this.tone("triangle",s,s,.14,.09+Math.min(.09,e*.002),{wet:.35}),t==="bolt"?this.noise("bandpass",3200,.5,.12,.4,{to:700}):t==="laser"?this.tone("sawtooth",2200,280,.13,.14):t==="saw"?this.tone("sawtooth",900,1500,.1,.09):t==="hammer"?this.tone("sine",130,42,.16,.9):t==="paint"?this.noise("lowpass",900,3,.1,.8,{to:200}):t==="rocket"?this.noise("lowpass",700,.7,.16,.7):t==="pixel"&&this.tone("square",1300,420,.07,.1)}collapse(e,t,n){if(!this.ok)return;let s=.35+t*.06;if(this.duck.gain.cancelScheduledValues(0),this.duck.gain.setTargetAtTime(.35,this.ctx.currentTime,.01),this.duck.gain.setTargetAtTime(1,this.ctx.currentTime+.12,.12),n==="typewriter"&&this.tone("sine",2350,2345,.7,.2,{wet:.4}),e==="float"){[0,2,4,6].forEach((r,a)=>{let o=bn(this.degree(r,2));this.tone("sine",o,o*1.02,.7,.16,{at:a*.045,wet:.7})}),this.tone("sine",90,200,.5,.45);return}if(e==="freeze"){[3100,4100,5200].forEach((r,a)=>this.tone("sine",r,r,.12,.09,{at:a*.02,wet:.6}));return}if(e==="hole"){this.tone("sine",60,420,.55,.5),this.noise("bandpass",300,1.5,.58,.4,{to:3e3});return}if(e==="twister"&&this.noise("bandpass",350,2.5,.8,.8,{to:1500,wet:.3}),e==="fireworks")for(let r=0;r<7;r++){let a=.28+Math.random()*.5;this.noise("bandpass",1700+Math.random()*1800,.7,.14,.38,{at:a,wet:.5})}if(e==="party"&&[0,2,4,5].forEach((r,a)=>{let o=bn(this.degree(r,3));this.tone("square",o,o,.12,.07,{at:a*.05,wet:.3})}),e==="overload"){this.tone("sawtooth",55,110,.42,.4,{lp:1800,wet:.2}),this.tone("square",2600,90,.3,.13,{at:.12,wet:.3});for(let r=0;r<10;r++)this.noise("bandpass",2500+Math.random()*5e3,2.5,.02,.5,{at:Math.random()*.4,wet:.3})}this.boom(s)}boom(e=.4){this.tone("sine",135,34,.38,.85),this.tone("triangle",72,38,.24,.45),this.noise("lowpass",1500,.6,.32,.75,{to:160,wet:e});for(let t=0;t<7;t++)this.noise("bandpass",500+Math.random()*1700,2.5,.035+Math.random()*.04,.42,{at:.03+t*.03+Math.random()*.03,wet:.2})}shatter(){if(this.ok){for(let e=0;e<9;e++)this.tone("sine",2e3+Math.random()*4500,1800,.09,.1,{at:Math.random()*.13,wet:.5});this.boom(.5)}}miss(){this.ok&&(this.tone("square",150,98,.11,.2,{lp:900}),this.noise("lowpass",500,1,.05,.5),this.note=0)}milestone(e){if(!this.ok)return;let t=Math.min(4,Math.floor(e/25));[0,2,4,5,7].forEach((n,s)=>{let r=bn(this.degree(n+t,2));this.tone("sawtooth",r,r,.24,.12,{at:s*.045,wet:.5,lp:3200})})}coin(e=0){if(!this.ok)return;let t=1180*Math.pow(2,Math.min(12,e)/12);this.tone("square",t,t,.045,.1),this.tone("square",t*1.335,t*1.335,.15,.1,{at:.04,wet:.2})}star(e){if(!this.ok)return;let t=bn(this.degree(e*2+2,3));this.boom(.2),this.tone("triangle",t,t,.5,.28,{wet:.6})}buy(){this.ok&&[0,2,4,7,9].forEach((e,t)=>{let n=bn(this.degree(e,2));this.tone("triangle",n,n,.3,.2,{at:t*.055,wet:.5})})}tick(){this.ok&&this.noise("bandpass",2600,3,.014,.28)}deny(){this.ok&&(this.tone("square",190,170,.07,.13,{lp:1200}),this.tone("square",140,125,.1,.13,{at:.08,lp:1200}))}fail(){this.ok&&(this.boom(.6),[4,2,1,0].forEach((e,t)=>{let n=bn(this.degree(e,1));this.tone("sawtooth",n,n*.97,.3,.16,{at:.2+t*.13,wet:.4,lp:1400})}))}schedule(){let e=this.ctx;if(!(!e||e.state!=="running"))for(this.next<e.currentTime-.2&&(this.next=e.currentTime+.05);this.next<e.currentTime+.12;)this.playing&&this.music>.01&&this.beat(this.step,this.next-e.currentTime),this.step=(this.step+1)%64,this.next+=60/this.world.bpm/4*(this.step%2?1.08:.92)}beat(e,t){let n=this.heat,s=e%16,r=Math.floor(e/16),a=[0,3,1,4][r],o={dest:this.mus,at:t};if((n>.5?s%4===0:s===0||s===10)&&this.tone("sine",125,42,.16,.8,o),n>1&&(s===4||s===12)&&(this.noise("bandpass",1700,.8,.12,.4,o),this.tone("triangle",200,150,.06,.22,o)),n>.25&&s%(n>2?1:2)===(n>2,0)&&this.noise("highpass",8e3,.8,s%4===2?.07:.025,s%4===2?.2:.1,o),[0,3,6,10,13].includes(s)){let l=bn(this.degree(a+(s===10?2:0),-1));this.tone("sawtooth",l,l,.18,.34,{...o,lp:260+n*190})}if(s===0||n>1.5&&s===8)for(let l of[0,2,4]){let c=bn(this.degree(a+l,1));this.tone("triangle",c,c,1.1,.07,{...o,attack:.05})}if(n>1.8&&s%2===0){let l=bn(this.degree(a+[0,2,4,5,7,5,4,2][s/2],2));this.tone("square",l,l,.09,.05,o)}if(n>2.9){let l=bn(this.degree(a+[0,4,2,5,4,7,5,9][e*3%8],3));this.tone("sawtooth",l,l,.07,.035,{...o,lp:4200})}}};var aM=[10,25,50,75,100,150,200,300,400,500],sd=i=>4*(1-Math.exp(-i/26)),oM=i=>10+Math.min(i,60),eh=class{constructor({next:e,total:t=1/0,time:n=0,press:s=null,gold:r=.09,rng:a=Math.random,relaxed:o=!1}){Object.assign(this,{next:e,total:t,limit:n,press:s,goldRate:r,rng:a,relaxed:o}),this.gap=1,this.pressWpm=s?s.wpm:0,this.time=0,this.started=!1,this.over=null,this.combo=0,this.bestCombo=0,this.score=0,this.coins=0,this.words=0,this.clean=0,this.golden=0,this.hits=0,this.misses=0,this.keys={},this.dealt=0,this.queue=[],this.word=this.deal(),this.i=0,this.dirty=!1,this.wordStart=0,this.fill()}deal(){return this.dealt>=this.total?null:(this.dealt++,{text:this.next().toUpperCase(),gold:!this.relaxed&&this.dealt>2&&this.rng()<this.goldRate})}fill(){for(;this.queue.length<2;){let e=this.deal();if(!e)break;this.queue.push(e)}}get wpm(){return this.time<1?0:this.hits/5/(this.time/60)}get accuracy(){let e=this.hits+this.misses;return e?this.hits/e:1}get heat(){return sd(this.combo)}get left(){return this.limit?Math.max(0,this.limit-this.time):0}type(e){if(this.over||!this.word)return null;e=e.toUpperCase();let t=this.word.text[this.i],n=this.keys[t]||=[0,0];if(this.started||(this.started=!0,this.wordStart=0),e!==t){this.misses++,n[1]++,this.dirty=!0;let a=this.combo;return this.combo=Math.floor(this.combo/2),this.press&&(this.gap=Math.max(.02,this.gap-.012)),{type:"miss",want:t,ch:e,lost:a-this.combo}}n[0]++,this.hits++,this.combo++,this.bestCombo=Math.max(this.bestCombo,this.combo);let s=oM(this.combo);this.press&&(this.gap=Math.min(1,this.gap+.02));let r={type:"hit",ch:e,index:this.i,word:this.word,combo:this.combo,milestone:aM.includes(this.combo)?this.combo:0};if(this.i++,this.i===this.word.text.length){let a=this.word.text.length,o=this.time-this.wordStart;r.done=!0,r.clean=!this.dirty;let l=o>0?a/5/(o/60):0;s+=a*15+(r.clean?a*10:0)+Math.round(Math.min(l,160)/2),r.coins=this.relaxed?0:1+Math.min(5,Math.floor(this.combo/20))+(this.word.gold?12:0),this.coins+=r.coins,this.words++,r.clean&&this.clean++,this.word.gold&&this.golden++,this.press?.ramp&&(this.pressWpm+=this.press.ramp),this.word=this.queue.shift()||null,this.i=0,this.dirty=!1,this.wordStart=this.time,this.fill(),this.word||(this.over="clear",r.over="clear")}return this.score+=s,r.points=s,r}tick(e){return this.over||!this.started?null:(this.time+=e,this.press&&(this.gap-=this.pressWpm/12*.02*e,this.gap<=0)?(this.gap=0,this.over="crushed"):this.limit&&this.time>=this.limit?(this.time=this.limit,this.over="time"):null)}summary(){return{over:this.over,score:this.score,coins:this.coins,words:this.words,clean:this.clean,golden:this.golden,hits:this.hits,misses:this.misses,combo:this.bestCombo,wpm:Math.round(this.wpm),acc:this.accuracy,keys:this.keys,time:this.time}}};function gm(i,e,t=1){if(e.over!=="clear")return 0;let n=i.wpm*t;return e.acc>=.96&&e.wpm>=n?3:e.acc>=.9&&e.wpm>=n*.7?2:1}var ki=[{id:"board",name:"Keyboards",one:"Keyboard",hint:"What you hit"},{id:"world",name:"Worlds",one:"World",hint:"Where it happens"},{id:"sound",name:"Switches",one:"Switch",hint:"How it clacks"},{id:"strike",name:"Strikes",one:"Strike",hint:"How letters fly"},{id:"finish",name:"Finishers",one:"Finisher",hint:"How words die"},{id:"type",name:"Letters",one:"Letters",hint:"What you break"}],zr={board:[{id:"slab",name:"Stock Slab",blurb:"Issued with the desk.",price:0,shape:"slab",cap:"#26262b",legend:"#ffffff",body:"#3a3a41",rough:.5},{id:"soda",name:"Cream Soda",blurb:"Beige, chunky, from 1986.",price:150,shape:"sculpt",cap:"#efe3c8",alt:"#8f7f6d",legend:"#3a2d22",body:"#cdbb98",rough:.7},{id:"faithful",name:"Old Faithful",blurb:"Round typewriter keys on brass stalks.",price:400,shape:"round",cap:"#17120e",legend:"#fff1d6",body:"#4a2618",ring:"#c99a4a",rough:.3},{id:"boba",name:"Boba",blurb:"Pastel pebbles with extra bounce.",price:550,shape:"pebble",caps:["#ffb3c7","#bfe8d4","#ffe3a3","#c9c3ff"],legend:"#47304a",body:"#fff4ee",rough:.25,squish:1.8},{id:"brick",name:"Brickboard",blurb:"Studs up. Do not step on it.",price:700,shape:"brick",caps:["#d92b2b","#f5c518","#1f7ae0","#2aa84a"],legend:"#ffffff",body:"#7c8590",rough:.3},{id:"riot",name:"RGB Riot",blurb:"More colors, more words per minute. Probably.",price:900,shape:"sculpt",cap:"#101014",legend:"#ffffff",body:"#08080b",rough:.4,rgb:!0},{id:"ivory",name:"Ivory",blurb:"Eighty-eight keys, minus sixty.",price:1100,shape:"piano",cap:"#fbf8f0",alt:"#141414",legend:"#1a1a1a",altLegend:"#ffffff",body:"#160d0a",rough:.12},{id:"hive",name:"Hive",blurb:"Honeycomb caps. The bees are fine.",price:1300,shape:"hex",cap:"#f0a818",legend:"#2a1700",body:"#4a2b05",rough:.3},{id:"terminal",name:"Root Access",blurb:"Phosphor legends on dead-black plastic.",price:1500,shape:"slab",cap:"#050b07",legend:"#3dff88",body:"#0a140d",rough:.6,litLegend:!0},{id:"tesla",name:"Tesla Deck",blurb:"Every key arcs to its neighbors. Dry hands only.",price:1700,shape:"sculpt",cap:"#0c1226",legend:"#8feaff",body:"#141c38",rough:.3,litLegend:!0,pulse:"#1fb6ff",arc:!0},{id:"jelly",name:"Jelly",blurb:"Wobbles for a while after you leave.",price:1900,shape:"pebble",caps:["#ff3d6e","#ff8b1f","#36c95f","#8a4dff"],legend:"#ffffff",body:"#f7e9f5",rough:.05,squish:3,clear:!0},{id:"ghost",name:"Ghostware",blurb:"Frosted glass, barely there.",price:2600,shape:"sculpt",cap:"#d8f2ff",legend:"#0b2a3a",body:"#9fc3d3",rough:.08,clear:!0,rgb:!0},{id:"bullion",name:"Bullion",blurb:"Solid gold. Terrible for your wrists.",price:5e3,shape:"sculpt",cap:"#ffc53d",legend:"#4a2600",body:"#a86a0a",rough:.18,metal:1}],world:[{id:"hotplate",name:"Hot Plate",blurb:"Starts yellow. Does not stay yellow.",price:0,accent:"#ff3b14",core:"#ff5a1f",pattern:"dots",ambient:null,stages:[["#f7c81e","#ffe15a","#2b2a30"],["#ff9a1f","#ffc14d","#29262c"],["#e8431f","#ff7a3a","#231a1f"],["#4a0f2e","#a81f3f","#ffe9c9"],["#1c0a3a","#6a1fc2","#fff3df"]],confetti:["#ff3b14","#ffffff","#1c0a3a","#ffd21f"],root:45,scale:"minor",bpm:104},{id:"press",name:"Newsprint",blurb:"Ink, paper, one angry red.",price:200,accent:"#e0122f",core:"#e0122f",pattern:"dots",ambient:"scraps",stages:[["#e9e6df","#faf8f3","#1d1d1f"],["#cfcbc2","#f0ece2","#1a1a1c"],["#a19c93","#d9d3c8","#161618"],["#2a2a2c","#6d6a66","#f4f1ea"],["#0c0c0d","#8f0f22","#ffffff"]],confetti:["#ffffff","#1d1d1f","#e0122f"],root:43,scale:"dorian",bpm:98},{id:"deep",name:"Deep End",blurb:"Sink a little further with every combo.",price:450,accent:"#ffd23f",core:"#ffb52e",pattern:"waves",ambient:"bubbles",stages:[["#4cc9d6","#a8f0ea","#0c3a52"],["#1fa0c0","#6fe0e0","#082f47"],["#0f6a9a","#38b4d6","#e6fbff"],["#08345f","#1a7ab0","#d5f6ff"],["#03112e","#0c4f9a","#ffe38a"]],confetti:["#ffd23f","#a8f0ea","#ff6f61","#ffffff"],root:41,scale:"major",bpm:88},{id:"candy",name:"Sugar Rush",blurb:"Glossy, loud, bad for your teeth.",price:600,accent:"#ff2e88",core:"#ffffff",pattern:"rays",ambient:"sprinkles",tints:["#ff4d6d","#ff9f1c","#2ec4b6","#9b5de5","#3a86ff"],rough:.15,stages:[["#ffc2d9","#ffe9f1","#ff4d6d"],["#ff9ec4","#ffd6e6","#ff4d6d"],["#ff6fa8","#ffb3cf","#ff4d6d"],["#7a2bbf","#d65db1","#ff4d6d"],["#3a0ca3","#b5179e","#ff4d6d"]],confetti:["#ff4d6d","#ff9f1c","#2ec4b6","#ffffff","#9b5de5"],root:48,scale:"major",bpm:118},{id:"grove",name:"Moss Garden",blurb:"Stone letters. Falling petals. Loud keyboard.",price:800,accent:"#ff6f91",core:"#ffc2d1",pattern:"rings",ambient:"petals",rough:.95,stages:[["#c7d8a8","#eef4d8","#4b5548"],["#9dbb7c","#dbe8b8","#434d41"],["#5f8a5a","#aecb8a","#263026"],["#23483c","#5a8f6b","#f1f4e4"],["#0e241f","#2f6b57","#ffe3ea"]],confetti:["#ff6f91","#ffc2d1","#ffffff","#8fbf6a"],root:45,scale:"penta",bpm:80},{id:"arcade",name:"Coin-Op",blurb:"The carpet glows. You can smell the popcorn.",price:1e3,accent:"#19f0ff",core:"#ff2bd6",pattern:"grid",ambient:"pixels",metal:.6,rough:.25,stages:[["#120a2e","#2b1a6b","#e8e4ff"],["#1a0a3c","#47209a","#e8e4ff"],["#2a0a4a","#7a1fb0","#f4e4ff"],["#3a0648","#c21f9a","#ffe4fb"],["#0a1a4a","#0fb5d6","#ffffff"]],confetti:["#19f0ff","#ff2bd6","#fff23d","#ffffff"],root:40,scale:"minor",bpm:124},{id:"frost",name:"Cold Snap",blurb:"Letters of ice. They crack beautifully.",price:1300,accent:"#2b6bff",core:"#d9fbff",pattern:"none",ambient:"snow",rough:.08,ice:!0,stages:[["#d7e8f2","#ffffff","#6fb4d8"],["#b4d4e8","#f0faff","#5aa6d2"],["#7fb2d6","#d3edfa","#2f7fb8"],["#1f4a7a","#5fa3d6","#cfeeff"],["#081a3a","#2bd6b4","#e4fbff"]],confetti:["#ffffff","#9fdcff","#2b6bff"],root:47,scale:"dorian",bpm:92},{id:"storm",name:"Storm Cell",blurb:"Lightning behind the letters. More of it as you heat up.",price:1500,accent:"#ffe52e",core:"#5fe0ff",pattern:"bolts",ambient:"sparks",metal:.35,rough:.3,stages:[["#0b1129","#24458f","#dcecfb"],["#0b1036","#2a4fc0","#e2f0ff"],["#110b42","#4534d6","#e9ecff"],["#0d0530","#5f22cf","#e6f4ff"],["#03061a","#1266d6","#e0f8ff"]],confetti:["#ffe52e","#5fe0ff","#ffffff","#7a35ff"],root:40,scale:"dorian",bpm:128},{id:"forge",name:"Forge",blurb:"Basalt outside, lava inside.",price:1700,accent:"#ff8a1f",core:"#ff6a00",pattern:"embers",ambient:"embers",rough:.9,stages:[["#3a2f2e","#7a5a4a","#171314"],["#3a2320","#a85a34","#171213"],["#3a1612","#d6541f","#140f10"],["#2a0a08","#ff5a14","#120c0d"],["#1a0404","#ffa01f","#100a0a"]],confetti:["#ff6a00","#ffd21f","#3a1612"],root:38,scale:"minor",bpm:96},{id:"orbit",name:"Low Orbit",blurb:"Nobody can hear you clack.",price:2200,accent:"#b6ff3d",core:"#b6ff3d",pattern:"stars",ambient:"dust",metal:.3,rough:.4,stages:[["#0a0d18","#1f2a4a","#e9edf7"],["#0a1024","#22407a","#e9edf7"],["#120c30","#4a2fa0","#f0ebff"],["#1c0830","#8a2fb0","#ffeefd"],["#05140f","#1fa06a","#f2ffe0"]],confetti:["#b6ff3d","#ffffff","#7a5cff"],root:43,scale:"lydian",bpm:90},{id:"vault",name:"The Vault",blurb:"Gold letters, black velvet, no witnesses.",price:4e3,accent:"#ffcf4a",core:"#fff0b0",pattern:"rays",ambient:"dust",metal:1,rough:.22,stages:[["#14110d","#3a2f1a","#ffc53d"],["#17110a","#4a3a1c","#ffc53d"],["#1a0c08","#5a3018","#ffcc4d"],["#1a0610","#6a1a2c","#ffd466"],["#0c0416","#56186a","#ffe08a"]],confetti:["#ffcf4a","#ffffff","#8a5f14"],root:46,scale:"dorian",bpm:100}],sound:[{id:"thock",name:"Thock",blurb:"Deep, lubed, slightly smug.",price:0},{id:"clicky",name:"Office Menace",blurb:"Loud blue switches. HR has been told.",price:120},{id:"typewriter",name:"Carriage Return",blurb:"Steel arms, and a bell on every word.",price:300},{id:"bubble",name:"Bubble Wrap",blurb:"One pop per letter, forever.",price:500},{id:"kalimba",name:"Thumb Piano",blurb:"Every word plays a little tune.",price:700},{id:"drums",name:"Drum Kit",blurb:"Bottom row kicks, home row snares, top row hats.",price:900},{id:"arcade",name:"Eight Bit",blurb:"Square waves and no regrets.",price:1100},{id:"tesla",name:"Tesla Coil",blurb:"A crackle, a hum, a faint smell of ozone.",price:1200},{id:"marble",name:"Marble Run",blurb:"Glass on wood, rolling uphill.",price:1400},{id:"choir",name:"Tiny Choir",blurb:"They have been practicing.",price:2e3}],strike:[{id:"comet",name:"Comet",blurb:"The key fires its own letter.",price:0},{id:"paint",name:"Paintball",blurb:"Leaves a mess on purpose.",price:250},{id:"bolt",name:"Live Wire",blurb:"Lightning from keycap to letter.",price:500},{id:"saw",name:"Sawblade",blurb:"Curves in from the side, spinning.",price:750},{id:"rocket",name:"Rocket Mail",blurb:"Up, over, and down on its head.",price:1e3},{id:"hammer",name:"Whack",blurb:"A mallet for every mistake it has not made.",price:1400},{id:"laser",name:"Red Pen",blurb:"A cutting beam with strong opinions.",price:1800},{id:"pixel",name:"Bit Stream",blurb:"A swarm of cubes that knows where to go.",price:2400}],finish:[{id:"slam",name:"Slam",blurb:"Everything falls down at once.",price:0},{id:"blast",name:"Blast",blurb:"Chunks go everywhere, including at you.",price:300},{id:"float",name:"Zero G",blurb:"Gravity gives up. So does the word.",price:550},{id:"party",name:"Party Popper",blurb:"The word was confetti all along.",price:800},{id:"freeze",name:"Flash Freeze",blurb:"One cold beat of silence, then glass.",price:1100},{id:"overload",name:"Overload",blurb:"The pieces arc, then the fuse goes.",price:1300},{id:"twister",name:"Twister",blurb:"Picks up the pieces. Does not return them.",price:1500},{id:"hole",name:"Black Hole",blurb:"Eats the word, burps a shockwave.",price:2200},{id:"fireworks",name:"Finale",blurb:"Every piece is a rocket.",price:3e3}],type:[{id:"archivo-black",name:"Heavyweight",blurb:"Plain, wide and very breakable.",price:0},{id:"titan-one",name:"Marshmallow",blurb:"Round and full of air.",price:250},{id:"alfa-slab-one",name:"Wanted",blurb:"Slab serifs off a saloon poster.",price:450},{id:"bungee",name:"Shopfront",blurb:"Signage with good posture.",price:700},{id:"black-ops-one",name:"Crate",blurb:"Stenciled, dropped by parachute.",price:1e3},{id:"press-start-2p",name:"Blocky",blurb:"Eight pixels tall and proud.",price:1400}]},ti=(i,e,t,n,s,r)=>({board:i,world:e,sound:t,strike:n,finish:s,type:r}),vo=[{id:"stock",name:"Out of the Box",blurb:"How it all looked on day one.",look:ti("slab","hotplate","thock","comet","slam","archivo-black"),words:["FRESH","CLEAN","START"]},{id:"volt",name:"High Voltage",blurb:"Arcing keys, lightning, crackle. Fully electric.",look:ti("tesla","storm","tesla","bolt","overload","black-ops-one"),words:["VOLT","SURGE","SHOCK","STORM"]},{id:"pressday",name:"Press Day",blurb:"Typewriter, newsprint, a bell on every word.",look:ti("faithful","press","typewriter","hammer","slam","alfa-slab-one"),words:["EXTRA","PRINT","SCOOP","INK"]},{id:"sugar",name:"Sugar High",blurb:"Jelly keys, candy letters, bubble pops.",look:ti("jelly","candy","bubble","paint","party","titan-one"),words:["CANDY","YUM","FIZZ","SWEET"]},{id:"tide",name:"Tide Pool",blurb:"Pastel pebbles under warm water.",look:ti("boba","deep","marble","comet","float","titan-one"),words:["WAVE","FLOAT","SHELL","DRIFT"]},{id:"sunday",name:"Slow Sunday",blurb:"Piano keys, thumb piano, falling petals.",look:ti("ivory","grove","kalimba","comet","twister","archivo-black"),words:["PETAL","BREEZE","QUIET","MOSS"]},{id:"coin",name:"Insert Coin",blurb:"RGB, square waves and blocky letters.",look:ti("riot","arcade","arcade","pixel","fireworks","press-start-2p"),words:["READY","GO","BONUS","WIN"]},{id:"zero",name:"Absolute Zero",blurb:"Frosted glass, ice letters, one cold laser.",look:ti("ghost","frost","marble","laser","freeze","bungee"),words:["FROST","ICE","SHIVER","SNOW"]},{id:"metal",name:"Heavy Metal",blurb:"Lava, rockets and a drum kit under your fingers.",look:ti("hive","forge","drums","rocket","blast","black-ops-one"),words:["LAVA","IRON","RIFF","LOUD"]},{id:"far",name:"Far Side",blurb:"Green phosphor, distant voices, a black hole.",look:ti("terminal","orbit","choir","saw","hole","bungee"),words:["ORBIT","MOON","STAR","VOID"]},{id:"money",name:"Old Money",blurb:"Gold on gold. A choir, naturally.",look:ti("bullion","vault","choir","hammer","fireworks","alfa-slab-one"),words:["GOLD","RICH","VAULT","LUXE"]}],xm=.2,ls=[{id:"set",name:"Sets",hint:"Everything at once"},...ki],yo=i=>i==="set"?vo:zr[i],cs=(i,e)=>(i==="set"?vo.find(t=>t.id===e)?.look:ni(i,e)&&{[i]:e})||null,th=Object.fromEntries(ki.map(i=>[i.id,zr[i.id][0].id])),ni=(i,e)=>zr[i]?.find(t=>t.id===e)||null,nh=Object.values(zr).flat().length;var ih=i=>!!i&&typeof i=="object"&&!Array.isArray(i),rd=i=>Array.isArray(i)?"list":i===null?"null":typeof i,_m=i=>Number.isFinite(i)&&i>0?Math.round(i):0;function vm(i,e,t=1){let n={...i};for(let[s,r]of Object.entries(e))s!=="__proto__"&&(s in i?ih(i[s])&&ih(r)?n[s]=t?vm(i[s],r,t-1):r:(rd(i[s])===rd(r)||i[s]===null)&&(n[s]=rd(r)==="number"&&!Number.isFinite(r)?i[s]:r):n[s]=r);return n}function lM(i){if(typeof i!="string")return i;let e=i.split("."),t=e.pop(),n=s=>e.reduce((r,a)=>r[a]||={},s);return{get:s=>n(s)[t]||0,set:(s,r)=>{n(s)[t]=r}}}var ad=i=>Object.entries(i).map(([e,t])=>[e,lM(t)]);function ym({slug:i,fresh:e,clean:t,levels:n=0,purses:s={},adds:r={},tops:a={},lists:o={},picks:l}){let c=`${i}-v1`,h=globalThis.GS?.sync?globalThis.GS.sync(i):null,d=()=>({...e(),...n&&{stars:{},unlocked:1},me:"",copies:{},chose:0}),u=()=>{try{let L=JSON.parse(localStorage.getItem(c)||"null");return ih(L)?L:null}catch{return null}},f=d(),p=vm(d(),u()||{});for(let L of Object.keys(p.copies))ih(p.copies[L])||delete p.copies[L];t?.(p);let _=ad(s),m=ad(r),g=ad(a),v=Object.entries(o),T=L=>Object.values(p.copies).reduce((z,U)=>z+(Number(U[L])||0),0),S=(L,z)=>(z.get(f)||0)+T(`${L}.e`)-T(`${L}.s`),E=(L,z)=>(z.get(f)||0)+T(L);function y(){p.me||(p.me=(globalThis.crypto?.randomUUID?.()||Math.random().toString(36).slice(2)+Date.now().toString(36)).replace(/[^A-Za-z0-9]/g,"").slice(0,24));let L=p.copies[p.me]||={},z=(U,X)=>{X>0&&(L[U]=(L[U]||0)+X)};for(let[U,X]of _){let H=Math.round(X.get(p))-S(U,X);z(H>0?`${U}.e`:`${U}.s`,Math.abs(H))}for(let[U,X]of m)z(U,Math.round(X.get(p))-E(U,X))}let x=(L,z)=>{let U=z.at.split(".").reduce((X,H)=>X?.[H],L);return Array.isArray(U)?U:Object.keys(U||{}).filter(X=>U[X])};function w(L,z){let U=L.at.split("."),X=U.pop(),H=U.reduce((Y,re)=>Y[re]||={},p);Array.isArray(H[X])?H[X].push(z):(H[X]||={})[z]=L.as?L.as(z):1}function N(){let L={max:{},has:[],cnt:{}};for(let[z,U]of g)_m(U.get(p))>(U.get(f)||0)&&(L.max[z]=_m(U.get(p)));for(let[z,U]of v)for(let X of x(p,U))U.ids.includes(X)&&!x(f,U).includes(X)&&L.has.push(`${z}:${X}`);for(let[z,U]of Object.entries(p.copies))Object.keys(U).length&&(L.cnt[z]={...U});return l&&p.chose&&(L.pick={at:p.chose,v:l.get(p)}),L}function R(L){if(L){y();for(let[z,U]of Object.entries(L.cnt||{})){let X=p.copies[z]||={};for(let[H,Y]of Object.entries(U))X[H]=Math.max(X[H]||0,Y)}for(let[z,U]of _)U.set(p,Math.max(0,S(z,U)));for(let[z,U]of m)U.set(p,E(z,U));for(let[z,U]of g)(L.max?.[z]||0)>(U.get(p)||0)&&U.set(p,L.max[z]);for(let z of L.has||[])for(let[U,X]of v){let H=z.slice(U.length+1);z.startsWith(`${U}:`)&&X.ids.includes(H)&&!x(p,X).includes(H)&&w(X,H)}l&&L.pick&&L.pick.at>p.chose&&(p.chose=L.pick.at,l.set(p,L.pick.v||{})),F=C()}}let C=()=>l?JSON.stringify(l.get(p)):"",F=C();function P(){if(n){for(let[L,z]of Object.entries(u()?.stars||{}))Number(z)>(p.stars[L]||0)&&(p.stars[L]=Math.min(3,Number(z)));for(let L of Object.keys(p.stars))p.stars[L]>0&&+L>=p.unlocked&&(p.unlocked=Math.min(n,+L+1))}}function k(){y();let L=C();L!==F&&(F=L,p.chose=Date.now()),P();try{localStorage.setItem(c,JSON.stringify(p))}catch{}h?.put(N())}return P(),R(h?.get()),{save:p,store:k,form:N,absorb:R,star(L,z){z>(p.stars[L]||0)&&(p.stars[L]=Math.min(3,z)),P()},onAccount(L){h?.on(z=>{R(z),k(),L?.()})}}}var rh={chill:.6,normal:1,fast:1.5},wm=()=>({coins:0,xp:0,stats:{words:0,hits:0,misses:0,clean:0,golden:0,runs:0,time:0,bestWpm:0,bestCombo:0,earned:0,spent:0,drills:0,bosses:0},keys:{},stars:{},levels:{},best:{rush:0,crush:0,daily:0},owned:Object.fromEntries(ki.map(i=>[i.id,[th[i.id]]])),equip:{...th},missions:[],trophies:{},daily:{last:"",streak:0},settings:{sfx:.8,music:.45,hints:!0,calm:!1,pace:"normal"},seen:!1}),hn=(i,e=0)=>typeof i=="number"&&isFinite(i)&&i>=0?i:e;function cM(i){let e=wm();if(!i||typeof i!="object")return e;e.coins=Math.floor(hn(i.coins)),e.xp=hn(i.xp),e.seen=!!i.seen;for(let n in e.stats)e.stats[n]=hn(i.stats?.[n]);for(let n in e.best)e.best[n]=hn(i.best?.[n]);for(let[n,s]of Object.entries(i.keys||{}))/^[A-Z]$/.test(n)&&Array.isArray(s)&&(e.keys[n]=[hn(s[0]),hn(s[1])]);for(let n of Vt){let s=i.levels?.[n.id];s&&(e.levels[n.id]={score:hn(s.score),wpm:hn(s.wpm)});let r=Math.min(3,Math.floor(hn(i.stars?.[n.id])));r&&(e.stars[n.id]=r)}for(let n of ki){let s=Array.isArray(i.owned?.[n.id])?i.owned[n.id].filter(r=>ni(n.id,r)):[];e.owned[n.id]=[...new Set([th[n.id],...s])],e.owned[n.id].includes(i.equip?.[n.id])&&(e.equip[n.id]=i.equip[n.id])}Array.isArray(i.missions)&&(e.missions=i.missions.filter(n=>hs[n?.kind]&&hn(n.goal)>0).slice(0,3).map(n=>({kind:n.kind,goal:n.goal,have:hn(n.have),reward:hn(n.reward)})));for(let n of Gr)i.trophies?.[n.id]&&(e.trophies[n.id]=1);i.daily&&(e.daily={last:/^\d{4}-\d\d-\d\d$/.test(i.daily.last)?i.daily.last:"",streak:Math.floor(hn(i.daily.streak))});let t=i.settings||{};return e.settings.sfx=Math.min(1,hn(t.sfx,e.settings.sfx)),e.settings.music=Math.min(1,hn(t.music,e.settings.music)),e.settings.hints=t.hints!==!1,e.settings.calm=!!t.calm,rh[t.pace]&&(e.settings.pace=t.pace),hs[i.lastMission]&&(e.lastMission=i.lastMission),e}var bm=["Two-Finger Tapper","Hunt and Pecker","Desk Drummer","Key Rattler","Loud Neighbor","Letter Bruiser","Word Wrecker","Clack Captain","Home Row Hero","Keyboard Menace","Glyph Breaker","Sentence Slayer","Noise Complaint","Alphabet Hazard","Living Earthquake","The Clackdown"],Hr=i=>Math.round(2500*Math.pow(i,1.6));function bo(i){let e=0;for(;i>=Hr(e+1);)e++;return{n:e+1,name:bm[Math.min(e,bm.length-1)],from:Hr(e),to:Hr(e+1),part:(i-Hr(e))/(Hr(e+1)-Hr(e))}}var hs={words:{text:i=>`Smash ${i} words`,goals:[40,70,110],rewards:[50,80,120],add:i=>i.words},clean:{text:i=>`Smash ${i} words without a slip`,goals:[25,45,80],rewards:[60,90,140],add:i=>i.clean},combo:{text:i=>`Reach a x${i} combo`,goals:[30,60,120],rewards:[50,90,160],add:i=>i.combo,max:!0},golden:{text:i=>`Break ${i} golden words`,goals:[3,6,10],rewards:[50,80,130],add:i=>i.golden},rush:{text:i=>`Smash ${i} words in one Rush`,goals:[14,20,28],rewards:[60,100,150],add:(i,e)=>e.mode==="rush"?i.words:0,max:!0},crush:{text:i=>`Last ${i} words in Crush`,goals:[15,25,40],rewards:[60,100,150],add:(i,e)=>e.mode==="crush"?i.words:0,max:!0},sharp:{text:i=>`Finish ${i} runs at 95% accuracy or better`,goals:[2,4,6],rewards:[50,90,130],add:i=>i.acc>=.95&&i.words>=8?1:0},runs:{text:i=>`Finish ${i} runs`,goals:[3,5,8],rewards:[40,70,110],add:i=>i.words>=5?1:0}};function Tm(i,e=Math.random){for(;i.missions.length<3;){let t=Object.keys(hs).filter(r=>!i.missions.some(a=>a.kind===r)&&r!==i.lastMission),n=t[Math.floor(e()*t.length)],s=Math.min(2,Math.floor(e()*(1+bo(i.xp).n/3)));i.missions.push({kind:n,goal:hs[n].goals[s],reward:hs[n].rewards[s],have:0})}}var Mm=i=>Object.values(i.stars).filter(e=>e>0).length,od=i=>Object.values(i.stars).reduce((e,t)=>e+t,0),sh=i=>Object.values(i.owned).reduce((e,t)=>e+t.length,0),Gr=[{id:"first",name:"Structural Damage",text:"Finish your first run",coins:30,test:i=>i.stats.runs>=1},{id:"w100",name:"Demolition Permit",text:"Smash 100 words",coins:50,test:i=>i.stats.words>=100},{id:"w1000",name:"Rubble Merchant",text:"Smash 1,000 words",coins:250,test:i=>i.stats.words>=1e3},{id:"w5000",name:"Out of Dictionary",text:"Smash 5,000 words",coins:1e3,test:i=>i.stats.words>=5e3},{id:"c25",name:"Warm Fingers",text:"Reach a x25 combo",coins:40,test:i=>i.stats.bestCombo>=25},{id:"c100",name:"Smoke Alarm",text:"Reach a x100 combo",coins:150,test:i=>i.stats.bestCombo>=100},{id:"c300",name:"Core Meltdown",text:"Reach a x300 combo",coins:600,test:i=>i.stats.bestCombo>=300},{id:"s40",name:"Brisk",text:"Finish a run at 40 WPM",coins:60,test:i=>i.stats.bestWpm>=40},{id:"s70",name:"Blurry Hands",text:"Finish a run at 70 WPM",coins:200,test:i=>i.stats.bestWpm>=70},{id:"s100",name:"Not Human",text:"Finish a run at 100 WPM",coins:700,test:i=>i.stats.bestWpm>=100},{id:"perfect",name:"Not a Scratch",text:"Finish a run with no slips",coins:80,test:(i,e)=>!!e&&e.misses===0&&e.words>=10},{id:"gold25",name:"Gold Digger",text:"Break 25 golden words",coins:120,test:i=>i.stats.golden>=25},{id:"boss1",name:"Pressed for Time",text:"Break your first press",coins:80,test:i=>i.stats.bosses>=1},{id:"l15",name:"Halfway Rude",text:"Clear 15 levels",coins:200,test:i=>Mm(i)>=15},{id:"l30",name:"Last Word",text:"Clear every level",coins:800,test:i=>Mm(i)>=Vt.length},{id:"st45",name:"Constellation",text:"Collect 45 stars",coins:400,test:i=>od(i)>=45},{id:"rush25",name:"Rush Hour",text:"Smash 25 words in one Rush",coins:150,test:i=>i.best.rush>=25},{id:"crush40",name:"Load Bearing",text:"Last 40 words in Crush",coins:200,test:i=>i.best.crush>=40},{id:"daily3",name:"Regular",text:"Play the Daily three days running",coins:120,test:i=>i.daily.streak>=3},{id:"daily7",name:"Part of the Furniture",text:"Play the Daily seven days running",coins:350,test:i=>i.daily.streak>=7},{id:"shop10",name:"Collector",text:"Own 15 items",coins:150,test:i=>sh(i)>=15},{id:"shopAll",name:"Bought the Shop",text:"Own everything",coins:2e3,test:i=>sh(i)>=nh}],ah=(i,e)=>e===1||i.stars[e-1]>0,oh=i=>Vt.find(e=>!(i.stars[e.id]>0))?.id||Vt.length,Em=(i,e)=>Object.entries(cs(i,e)||{}),Mo=(i,e,t)=>Em(e,t).filter(([n,s])=>!i.owned[n].includes(s)),us=(i,e,t)=>!!cs(e,t)&&!Mo(i,e,t).length,Os=(i,e,t)=>!!cs(e,t)&&Em(e,t).every(([n,s])=>i.equip[n]===s);function So(i,e,t){let n=Mo(i,e,t).reduce((s,[r,a])=>s+ni(r,a).price,0);return e==="set"?Math.round(n*(1-xm)/10)*10:n}function Am(i,e,t){if(!cs(e,t)||us(i,e,t))return!1;let n=So(i,e,t);if(!lh(i,n))return!1;i.coins-=n,i.stats.spent+=n;for(let[s,r]of Mo(i,e,t))i.owned[s].push(r);return ld(i,e,t)}var lh=(i,e)=>i.coins>=e;function ld(i,e,t){return us(i,e,t)?(Object.assign(i.equip,cs(e,t)),!0):!1}var Bs=(i=new Date)=>`${i.getFullYear()}-${String(i.getMonth()+1).padStart(2,"0")}-${String(i.getDate()).padStart(2,"0")}`,Rm=(i=new Date)=>{let e=new Date(i);return e.setDate(e.getDate()-1),Bs(e)},Cm=(i,e=new Date)=>[Bs(e),Rm(e)].includes(i.daily.last)?i.daily.streak:0;function ch(i,e=3){return Object.entries(i.keys).map(([t,[n,s]])=>({k:t,seen:n+s,rate:s/(n+s||1)})).filter(t=>t.seen>=5&&t.rate>.02).sort((t,n)=>n.rate-t.rate).slice(0,e).map(t=>t.k)}function Pm(i,e,t,n=new Date,s=Math.random){let r=[],a={lines:r,stars:0,newBest:!1,missions:[],trophies:[],rankUp:null},o=(d,u)=>{u>0&&(r.push({label:d,coins:u}),i.coins+=u,i.stats.earned+=u)},l=bo(i.xp),c=i.stats;t.mode!=="zen"?(c.words+=e.words,c.clean+=e.clean,c.golden+=e.golden,c.runs++,c.time+=e.time,c.bestCombo=Math.max(c.bestCombo,e.combo),e.words>=8&&(c.bestWpm=Math.max(c.bestWpm,e.wpm)),o("Words",e.coins)):(c.words+=e.words,o("Calm",Math.min(60,Math.floor(e.words/2)))),c.hits+=e.hits,c.misses+=e.misses,i.xp+=e.score;for(let[d,[u,f]]of Object.entries(e.keys)){let p=i.keys[d]||=[0,0];p[0]+=u,p[1]+=f,p[0]+p[1]>200&&(p[0]/=2,p[1]/=2)}if(t.mode==="level"){let d=a.stars=gm(t.level,e,rh[i.settings.pace]);if(d){let u=t.level.id,f={score:0,wpm:0,...i.levels[u],stars:i.stars[u]||0};o("Cleared",15),o(d-f.stars>1?`${d-f.stars} new stars`:"New star",Math.max(0,d-f.stars)*30),t.level.boss&&!f.stars&&o("Press broken",100),t.level.boss&&c.bosses++,a.newBest=f.score>0&&e.score>f.score,i.stars[u]=Math.max(f.stars,d),i.levels[u]={score:Math.max(f.score,e.score),wpm:Math.max(f.wpm,e.wpm)}}}else if(t.mode==="rush"||t.mode==="crush")o("Finish bonus",Math.min(40,e.words)),a.newBest=e.words>i.best[t.mode]&&i.best[t.mode]>0,a.newBest&&o("New best",40),i.best[t.mode]=Math.max(i.best[t.mode],e.words);else if(t.mode==="daily"){let d=Bs(n);i.daily.last!==d&&(i.daily.streak=i.daily.last===Rm(n)?i.daily.streak+1:1,i.daily.last=d,i.best.daily=0,o(`Daily, day ${i.daily.streak}`,Math.min(250,75+i.daily.streak*25))),a.newBest=i.best.daily>0&&e.score>i.best.daily,i.best.daily=Math.max(i.best.daily,e.score)}else t.mode==="drill"&&(c.drills++,o("Practice",15));if(t.mode!=="zen")for(let d of[...i.missions]){let u=hs[d.kind],f=u.add(e,t);d.have=u.max?Math.max(d.have,f):d.have+f,d.have>=d.goal&&(o(u.text(d.goal),d.reward),a.missions.push(u.text(d.goal)),i.missions.splice(i.missions.indexOf(d),1),i.lastMission=d.kind)}Tm(i,s);let h=bo(i.xp);return h.n>l.n&&(a.rankUp=h,o(`Rank ${h.n}`,50+h.n*10)),a.trophies=cd(i,t.mode==="zen"?null:e,o),a}function cd(i,e=null,t=(n,s)=>{i.coins+=s,i.stats.earned+=s}){let n=[];for(let s of Gr)!i.trophies[s.id]&&s.test(i,e)&&(i.trophies[s.id]=1,t(s.name,s.coins),n.push(s));return n}var Sm=i=>Number(i.daily.last.replaceAll("-",""))||0,hh=ym({slug:"clackdown",levels:Vt.length,fresh:wm,clean(i){Object.assign(i,cM(i)),i.unlocked=Math.min(Vt.length,Math.max(1,Math.floor(hn(i.unlocked))))},purses:{coins:"coins"},adds:{xp:"xp",...Object.fromEntries(["words","hits","misses","clean","golden","runs","bosses"].map(i=>[i,`stats.${i}`]))},tops:{rush:"best.rush",crush:"best.crush",wpm:"stats.bestWpm",combo:"stats.bestCombo",daily:{get:i=>Sm(i)&&Sm(i)*1e3+Math.min(999,i.daily.streak),set:(i,e)=>{let t=String(Math.floor(e/1e3)),n=`${t.slice(0,4)}-${t.slice(4,6)}-${t.slice(6)}`;n!==i.daily.last&&(i.best.daily=0),i.daily={last:n,streak:e%1e3}}},...Object.fromEntries(Vt.map(i=>[`score.${i.id}`,{get:e=>e.levels[i.id]?.score||0,set:(e,t)=>{(e.levels[i.id]||={score:0,wpm:0}).score=t}}]))},lists:{trophies:{at:"trophies",ids:Gr.map(i=>i.id)},...Object.fromEntries(ki.map(i=>[i.id,{at:`owned.${i.id}`,ids:zr[i.id].map(e=>e.id)}]))},picks:{get:i=>({...i.equip}),set:(i,e)=>{for(let t of ki)i.owned[t.id].includes(e[t.id])&&(i.equip[t.id]=e[t.id])}}}),hd=hh.save;Tm(hd);var _d={};m0(_d,{$:()=>uM,COMMANDS:()=>To,coin:()=>zi,goals:()=>md,hud:()=>gd,levels:()=>fd,menu:()=>ud,options:()=>dh,previewStatus:()=>wo,results:()=>xd,shop:()=>pd});var uM=(i,e=document)=>e.querySelector(i),Vn=i=>Math.round(i).toLocaleString("en-US"),zi=i=>`<span class="coin">${Vn(i)}</span>`,Im=i=>zi(i.coins),dM=i=>`<span class="stars" aria-label="${i} of 3 stars">${[1,2,3].map(e=>e<=i?"<i>\u2605</i>":"\u2605").join("")}</span>`,To=[["PLAY","levels"],["RUSH","rush"],["CRUSH","crush"],["DAILY","daily"],["ZEN","zen"],["TUNE","drill"],["SHOP","shop"],["GOALS","goals"],["OPTIONS","options"]];function ud(i){let e=Vt[oh(i)-1],t=i.daily.last===Bs(),n=Cm(i),s=ch(i),r=bo(i.xp),a={PLAY:`Level ${e.id}: ${e.name}. ${od(i)} of ${Vt.length*3} stars`,RUSH:i.best.rush?`60 seconds. Your best is ${i.best.rush} words`:"60 seconds, as many words as you can",CRUSH:i.best.crush?`Hold up the press. Your best is ${i.best.crush} words`:"Type fast enough to hold up the press",DAILY:t?`Done for today${i.best.daily?`. Best score ${Vn(i.best.daily)}`:""}`:n?`Day ${n+1} of your streak is waiting`:"One set of words a day, same for everyone",ZEN:"Slow sentences. No score, no clock",TUNE:s.length?`Practice ${s.join(", ")}, your slippery keys`:"Finds your weak keys and drills them",SHOP:`${sh(i)} of ${nh} collected`,GOALS:`${i.missions.length} missions, ${Object.keys(i.trophies).length} of ${Gr.length} trophies`,OPTIONS:"Sound, music, pace, motion"};return`<nav class="menu" aria-label="Main menu">${To.map(([o])=>`<button class="cmd" data-act="cmd" data-cmd="${o}" aria-label="${o[0]}${o.slice(1).toLowerCase()}. ${a[o]}"><b><i>${o[0]}</i>${o.slice(1)}</b><span>${a[o]}</span></button>`).join("")}</nav>
  <div class="corner">${Im(i)}<div>Rank ${r.n}, ${r.name}</div><div class="xp"><i style="width:${r.part*100}%"></i></div></div>
  <p class="tip"><span class="kb">Type a word from the list to go there</span><span class="tp">Tap a word to go there</span></p>`}var dd=(i,e)=>`<header><h2>${i}</h2>${Im(e)}</header>`,uh='<button class="btn alt" data-act="menu">Back<small>Esc</small></button>';function fd(i,e){return`<section class="sheet" aria-label="Levels">${dd("Levels",i)}<div class="scroll">${Qu.map((t,n)=>`<h3 class="chap">${n+1}. ${t.name}</h3>${Vt.filter(s=>s.chapter===n).map(s=>{let r=ah(i,s.id);return`<button class="row ${s.boss?"boss":""}" data-act="level" data-id="${s.id}" aria-selected="${s.id===e}" ${r?"":"disabled"}><strong>${s.name}</strong><p>${r?s.blurb:"Clear the level before it"}</p><span class="side">${dM(i.stars[s.id]||0)}</span></button>`}).join("")}`).join("")}</div><footer><button class="btn" data-act="go">Start<small>Enter</small></button>${uh}</footer></section>`}var fM=(i,e)=>i==="board"?[...e.caps||[e.cap,e.alt||e.cap],e.body]:[e.stages[0][0],e.stages[0][2],e.accent,e.stages[4][1]];function pM(i){let e=ni("world",i.look.world),t=ni("board",i.look.board),[n,s,r]=e.stages[0],a=t.caps||[t.cap,t.cap,t.alt||t.cap,t.cap];return`<span class="sws scene" style="background:radial-gradient(circle at 50% 35%, ${s}, ${n});color:${r};font-family:'${i.look.type}'">${i.words[0][0]}<span style="background:${t.body}">${a.map(o=>`<i style="background:${o}"></i>`).join("")}</span></span>`}var mM=(i,e)=>`<span class="parts">${ki.map(t=>{let n=i.owned[t.id].includes(e.look[t.id]);return`<span class="${n?"has":""}"><small>${t.one}</small>${ni(t.id,e.look[t.id]).name}${n?'<b aria-label="owned">\u2713</b>':""}</span>`}).join("")}</span>`,gM=(i,e,t)=>i==="set"?pM(e):i==="board"||i==="world"?`<span class="sws">${fM(i,e).map(n=>`<i style="background:${n}"></i>`).join("")}</span>`:i==="type"?`<span class="sws face" style="font-family:'${e.id}'">RG</span>`:`<canvas class="sws th" width="88" height="68" data-cat="${i}" data-id="${e.id}" data-n="${t}"></canvas>`;function wo(i,e,t){return[yo(e).find(n=>n.id===t).name,Os(i,e,t)?"In use":us(i,e,t)?"Yours":`${Vn(So(i,e,t))} coins`]}function pd(i,e,t,n=!0){let s=yo(e),r=e==="set",a=So(i,e,t),o=us(i,e,t),l=Os(i,e,t),c=lh(i,a)?0:a-i.coins,h=Mo(i,e,t).length,d=r&&h<5?`Buy the last ${h>1?h+" pieces":"piece"} for ${Vn(a)}`:`Buy ${r?"set ":""}for ${Vn(a)}`;return`<section class="sheet" aria-label="Shop">${dd("Shop",i)}<div class="tabs" role="tablist">${ls.map(u=>`<button role="tab" data-act="tab" data-cat="${u.id}" aria-selected="${u.id===e}">${u.name}</button>`).join("")}</div>
  <div class="scroll" role="listbox" aria-label="${ls.find(u=>u.id===e).name}">${s.map((u,f)=>{let p=us(i,e,u.id),_=So(i,e,u.id);return`<button class="row sw ${!p&&!lh(i,_)?"poor":""}" role="option" data-act="pick" data-id="${u.id}" aria-selected="${u.id===t}">${gM(e,u,f)}<strong>${u.name}</strong><p>${u.blurb}</p><span class="side">${Os(i,e,u.id)?'<span class="tag">In use</span>':p?'<span class="tag own">Owned</span>':zi(_)}</span>${r&&u.id===t?mM(i,u):""}</button>`}).join("")}</div>
  <footer>${l?'<button class="btn" disabled>In use</button>':o?`<button class="btn" data-act="buy">Use this${r?" set":""}<small>Enter</small></button>`:c>0?`<button class="btn" disabled>${Vn(c)} coins to go</button>`:`<button class="btn" data-act="buy">${d}<small>Enter</small></button>`}${uh}</footer></section>
  <aside class="deck" aria-label="Live preview"><div class="now"><strong>${wo(i,e,t)[0]}</strong><span>${wo(i,e,t)[1]}</span></div>
  <label class="heat"><span>Heat</span><input type="range" min="0" max="100" value="0" data-heat aria-label="Preview heat"><output>x0</output></label>
  <button class="btn" data-act="smash">Smash</button><button class="btn alt" data-act="auto" aria-pressed="${n}">Auto ${n?"on":"off"}</button>
  <i class="br"></i><p>Type or tap the keys, hit a letter, or drag to look around</p></aside>`}function md(i){let e=t=>`<div class="bar"><i style="width:${Math.min(100,t*100)}%"></i></div>`;return`<section class="sheet" aria-label="Goals">${dd("Goals",i)}<div class="scroll" tabindex="0"><h3 class="chap">Missions</h3>${i.missions.map(t=>`<div class="row"><strong>${hs[t.kind].text(t.goal)}</strong><p>${Vn(t.have)} of ${Vn(t.goal)}</p><span class="side">${zi(t.reward)}</span>${e(t.have/t.goal)}</div>`).join("")}
  <h3 class="chap">Trophies</h3>${Gr.map(t=>`<div class="row" ${i.trophies[t.id]?"":'style="opacity:.72"'}><strong>${t.name}</strong><p>${t.text}</p><span class="side">${i.trophies[t.id]?'<span class="tag">Won</span>':zi(t.coins)}</span></div>`).join("")}
  <h3 class="chap">Totals</h3><div class="row"><strong>${Vn(i.stats.words)} words</strong><p>${Vn(i.stats.hits)} letters, best ${Vn(i.stats.bestWpm)} WPM, best combo x${Vn(i.stats.bestCombo)}</p></div></div><footer>${uh}</footer></section>`}function dh(i,e){let t=i.settings,n=(s,r)=>`<div class="seg">${r.map(([a,o])=>`<button data-act="set" data-k="${s}" data-v="${a}" aria-pressed="${String(t[s])===String(a)}">${o}</button>`).join("")}</div>`;return`<section class="sheet" aria-label="Options"><header><h2>${e?"Paused":"Options"}</h2></header><div class="scroll">
  <div class="set"><label for="sfx">Sound <span>${Math.round(t.sfx*100)}</span></label><input id="sfx" type="range" min="0" max="100" value="${t.sfx*100}" data-k="sfx"></div>
  <div class="set"><label for="music">Music <span>${Math.round(t.music*100)}</span></label><input id="music" type="range" min="0" max="100" value="${t.music*100}" data-k="music"></div>
  <div class="set"><div class="lab">Pace</div><p>Sets star goals and how fast the press falls.</p>${n("pace",[["chill","Chill"],["normal","Normal"],["fast","Fast"]])}</div>
  <div class="set"><div class="lab">Light up the next key</div>${n("hints",[[!0,"On"],[!1,"Off"]])}</div>
  <div class="set"><div class="lab">Calm effects</div><p>Less shaking, no flashes, no slow motion.</p>${n("calm",[[!0,"On"],[!1,"Off"]])}</div></div>
  <footer>${e?'<button class="btn" data-act="resume">Resume<small>Esc</small></button><button class="btn alt" data-act="retry">Restart</button><button class="btn alt" data-act="quit">Quit</button>':uh}</footer></section>`}function gd(i,e){return`<div class="hl"><h3>${e}</h3><div class="pips"></div></div><div class="queue ${i.press?"boxed":""}"><div class="n2"></div><div class="n1"></div></div><div class="hr"><div class="num score">0</div><div class="coins"></div></div><button class="pausebtn" data-act="pause">Pause</button>`}function xd(i,e,t,n,s){let r=n.mode==="level"?e.over==="clear"?e.misses===0?"FLAWLESS":"CLEARED":"CRUSHED":n.mode==="crush"?"CRUSHED":n.mode==="rush"?"TIME":n.mode==="zen"?"REST":"DONE",a=Object.entries(e.keys).filter(([,c])=>c[1]).sort((c,h)=>h[1][1]-c[1][1]).slice(0,3).map(c=>c[0]),o=t.newBest?"New personal best.":n.mode==="level"&&t.stars>0&&t.stars<3?e.acc<.96?"Three stars need 96% accuracy.":`Three stars need ${Math.ceil(n.goal)} WPM.`:a.length?`Slipped on ${a.join(", ")}. They are glowing below.`:"Not one slip.",l=n.mode==="level"&&t.stars>0&&n.level.id<Vt.length;return`<section class="res" aria-label="Results"><div><h1>${r}</h1><p class="sub">${s}. ${o}</p>${n.mode==="level"&&e.over==="clear"?`<div class="st" aria-label="${t.stars} of 3 stars">${[1,2,3].map(c=>`<b class="${c<=t.stars?"on":""}" style="animation-delay:${.15+c*.22}s">\u2605</b>`).join("")}</div>`:""}
  <div class="trio"><div><div class="num">${e.wpm}</div><span>words per minute</span></div><div><div class="num">${Math.round(e.acc*100)}%</div><span>accuracy</span></div><div><div class="num">${n.mode==="rush"||n.mode==="crush"?e.words:"x"+e.combo}</div><span>${n.mode==="rush"||n.mode==="crush"?"words":"best combo"}</span></div></div>
  <div class="acts">${l?'<button class="btn" data-act="next">Next level<small>Enter</small></button><button class="btn alt" data-act="retry">Again<small>Tab</small></button>':'<button class="btn" data-act="retry">Again<small>Enter</small></button>'}<button class="btn alt" data-act="quit">${n.mode==="level"?"Levels":"Menu"}<small>Esc</small></button></div></div>
  <div class="pay"></div></section>`}var Wn="#ff5a2e",gi="#fff8ee",vd="#8a8092",Eo="#ffcf4a",xM="#8fdcff",En=(i,e=0,t=1)=>Math.max(e,Math.min(t,i)),mi=(i,e,t)=>i+(e-i)*t,An=i=>{let e=Math.sin(i*91.7)*4375.5;return e-Math.floor(e)},ds=(i,e,t,n,s,r=0)=>{i.save(),i.translate(e,t),i.rotate(r),i.fillRect(-n/2,-s/2,n,s),i.restore()},ks=(i,e,t,n)=>{i.beginPath(),i.arc(e,t,Math.max(0,n),0,7),i.fill()},Vr=(i,e,t,n)=>{i.strokeStyle=n,i.lineWidth=t,i.lineJoin="round",i.beginPath(),e.forEach((s,r)=>i[r?"lineTo":"moveTo"](...s)),i.stroke()};function Dm(i,e,t,n){i.fillStyle=Wn,i.beginPath();for(let s=0;s<16;s++){let r=s/16*6.283,a=s%2?n*.45:n;i.lineTo(e+Math.cos(r)*a,t+Math.sin(r)*a)}i.fill(),i.fillStyle=gi,ks(i,e,t,n*.35)}var Hi=[8,28],un=[32,14];function _M(i,e,t){let n=t%1.3/1.3,s=En(n/.4),r=n>.4,a=En((n-.4)/.6),o=h=>[mi(Hi[0],un[0],h),mi(Hi[1],un[1],h)];if(i.fillStyle=vd,i.globalAlpha=a>.8?(1-a)*5:1,!r)ds(i,un[0],un[1],11,14);else for(let h=0;h<4;h++){let d=h%2?1:-1,u=h>1?1:-1;i.fillStyle=h%3?vd:Wn,ds(i,un[0]+d*(2.8+a*9),un[1]+u*3.5-a*5+a*a*18,5,6.5,a*d*3)}i.globalAlpha=1,i.fillStyle="#5a5260",ds(i,Hi[0],Hi[1]+(n<.1?1.5:0),9,5);let[l,c]=o(s);if(e==="hammer")i.save(),i.translate(un[0]+2,31),i.rotate(mi(1.3,-.12,s*s)),i.fillStyle="#c98a4b",i.fillRect(-1,-16,2.4,16),i.fillStyle=Wn,i.fillRect(-6,-21,12,7),i.restore();else if(e==="laser")n<.55&&(Vr(i,[Hi,[un[0],un[1]+mi(-6,6,s)]],3.4,Wn),Vr(i,[Hi,[un[0],un[1]+mi(-6,6,s)]],1.3,gi));else if(e==="bolt"){if(n>.22&&n<.52){let h=Math.floor(t*24);Vr(i,Array.from({length:6},(d,u)=>{let[f,p]=o(u/5);return[f+(u%5?(An(h+u)-.5)*9:0),p+(u%5?(An(h*3+u)-.5)*9:0)]}),2,Eo)}}else if(!r){if(e==="comet"&&(i.fillStyle=Wn,i.beginPath(),i.moveTo(mi(Hi[0],l,.35),mi(Hi[1],c,.35)),i.lineTo(l-3,c-4),i.lineTo(l+3,c+4),i.fill(),ds(i,l,c,7,7,t*9),i.fillStyle=gi,ds(i,l,c,3,3,t*9)),e==="paint"&&(i.fillStyle="#ff2e88",ks(i,l,c-Math.sin(s*3.1)*9,4)),e==="saw"){let h=c-Math.sin(s*3.1)*11;i.fillStyle=gi;for(let d=0;d<4;d++)ds(i,l,h,9,9,t*20+d*.39);i.fillStyle=Wn,ks(i,l,h,2)}if(e==="rocket"){let h=_=>[mi(Hi[0],un[0],_),(1-_)**2*28+2*_*(1-_)*-16+_*_*10],[d,u]=h(s),[f,p]=h(En(s+.04));i.fillStyle=gi;for(let _=1;_<5;_++){let[m,g]=h(En(s-_*.07));i.globalAlpha=.7-_*.14,ks(i,m,g,1.4+_*.4)}i.globalAlpha=1,i.fillStyle=Wn,ds(i,d,u,9,4,Math.atan2(p-u,f-d))}if(e==="pixel")for(let h=0;h<9;h++){let[d,u]=o(En(s*1.5-h*.055)),f=Math.sin(En(s*1.5-h*.055)*3.1)*9;i.fillStyle=h%3?Wn:gi,i.fillRect(Math.round((d+(An(h)-.5)*f)/2)*2,Math.round((u+(An(h+9)-.5)*f)/2)*2,3,3)}}if(r&&a<.35&&Dm(i,un[0],un[1],11*Math.sin(En(a/.35)*3.1)),e==="paint"&&r){i.fillStyle="#ff2e88",i.globalAlpha=1-a;for(let h=0;h<7;h++)ks(i,un[0]+(An(h)-.5)*18,un[1]+(An(h+5)-.5)*14+a*6,1+An(h+2)*2.4);i.globalAlpha=1}}function vM(i,e,t){let n=t%1.7/1.7,s=En((n-.25)/.6),r=n>.25,a=0;e==="hole"&&r&&s<.9&&(i.fillStyle="#000",i.strokeStyle=Wn,i.lineWidth=1.6,i.beginPath(),i.ellipse(22,16,8*Math.sin(s*3.4),6*Math.sin(s*3.4),t*3,0,7),i.fill(),i.stroke());for(let o=0;o<3;o++)for(let l=0;l<5;l++){let c=a++,h=l-2,d=22+h*6,u=10+o*6,f=An(c+1),p=An(c+40),_=d,m=u,g=0,v=5.4,T=c%4===1?Wn:vd,S=1;if(r)switch(e){case"blast":_=d+h*s*13+(f-.5)*s*12,m=u+(o-1.6)*s*14,g=s*6*(f-.5),v+=s*4*p;break;case"float":m=u-s*s*(14+f*16),_=d+Math.sin(s*5+c)*2,g=s*(f-.5)*3,S=1-s*.8;break;case"party":_=d+h*s*5+(f-.5)*16*s,m=u-Math.sin(s*2.6)*15*(.4+p)+s*s*16,g=s*12*(f-.5),v=3.4,T=["#ff4d6d",Eo,"#2ec4b6",gi,"#9b5de5"][c%5];break;case"freeze":if(T=xM,s>.35){let E=(s-.35)/.65;_=d+h*E*7,m=u+E*E*26-E*8*p,g=E*5*(f-.5)}break;case"overload":{let E=En((s-.35)/.65);E?(_=d+h*E*12+(f-.5)*E*10,m=u+(o-1.7)*E*13,g=E*7*(f-.5)):(_+=(An(c+Math.floor(t*30))-.5)*2,m+=(An(c*3+Math.floor(t*30))-.5)*2),p>.6&&(T=Eo);break}case"twister":{let E=s*9+c*1.3,y=3+s*13;_=mi(d,22+Math.cos(E)*y,En(s*4)),m=mi(u,30-s*34+o*4,En(s*4)),g=E;break}case"hole":{let E=s*5+c,y=Math.hypot(d-22,u-16)*(1-s)+6*Math.sin(s*3);_=22+Math.cos(E)*y,m=16+Math.sin(E)*y*.8,g=E,v*=1-s;break}case"fireworks":{let E=En(s/(.4+f*.35));if(E<1)m=u-E*(u-4-p*9),_=d+(f-.5)*9*E,v=3;else{let y=En((s-.4-f*.35)*4);i.globalAlpha=1-y;for(let x=0;x<6;x++)i.fillStyle=[Wn,Eo,gi][c%3],ks(i,d+(f-.5)*9+Math.cos(x*1.05)*y*8,4+p*9+Math.sin(x*1.05)*y*8,1);i.globalAlpha=1;continue}break}default:{let E=s*s;_=d+h*s*3,m=Math.min(30-p*2,u+E*46),g=(f-.5)*s*3}}i.globalAlpha=S*(n>.92?(1-n)/.08:1),i.fillStyle=T,ds(i,_,m,v,v,g)}if(e==="overload"&&r&&s<.42)for(let o=0;o<2;o++)Vr(i,Array.from({length:7},(l,c)=>[5+c*5.7,8+o*13+(An(Math.floor(t*26)*7+c+o*9)-.5)*14]),1.7,o?gi:Eo);i.globalAlpha=1,r&&s<.3&&["slam","blast","party"].includes(e)&&Dm(i,22,e==="slam"?24:16,(e==="blast"?17:10)*Math.sin(s/.3*3.1))}var Wt=(i,e)=>i<0?0:Math.exp(-i*e),Lm={tesla:i=>(An(Math.floor(i*90))-.5)*2*(Wt(i,7)+Wt(i-.35,12)*.8+Wt(i-.6,14)*.6)+Math.sin(i*60)*.12,thock:i=>Math.sin(i*34)*Wt(i,5),clicky:i=>Math.sin(i*130)*(Wt(i,26)+.9*Wt(i-.4,22)+.3*Wt(i-.75,26)),typewriter:i=>Math.sin(i*110)*Wt(i,14)+.55*Math.sin(i*60)*Wt(i-.4,3),bubble:i=>Math.sin(i*i*70)*Math.sin(i*3.14),kalimba:i=>Math.sin(i*80)*(Wt(i,9)*.7+Wt(i-.33,9)+Wt(i-.66,9)*.8),drums:i=>Math.sin(i*26)*Wt(i,8)+(An(Math.floor(i*60))-.5)*2*(Wt(i-.4,9)+.5*Wt(i-.75,24)),arcade:i=>(Math.sin(i*(i<.5?38:60))>0?.75:-.75)*(i<.92?1:0),marble:i=>Math.sin(i*150)*(Wt(i,18)+Wt(i-.3,18)*.8+Wt(i-.52,18)*.6+Wt(i-.68,18)*.45+Wt(i-.8,18)*.3),choir:i=>(Math.sin(i*40)+Math.sin(i*43))*.45*Math.sin(i*3.14)};function yM(i,e,t){let n=Lm[e]||Lm.thock,s=t%1.4/1.1,r=[],a=60;for(let l=0;l<=a;l++)r.push([3+l/a*38,17-n(l/a)*12]);Vr(i,r,1.3,"#6b6272");let o=Math.floor(En(s)*a);o>1&&Vr(i,r.slice(0,o+1),2,Wn),s<1&&(i.fillStyle=gi,ks(i,...r[o],2.2))}var bM={strike:_M,finish:vM,sound:yM};function Nm(i,e,t){for(let n of i.querySelectorAll("canvas.th")){let s=n.parentElement.matches("[aria-selected=true], .hot");if(t&&!s&&n.dataset.done)continue;n.dataset.done=1;let r=n.getContext("2d");r.setTransform(n.width/44,0,0,n.height/34,0,0),r.clearRect(0,0,44,34),bM[n.dataset.cat](r,n.dataset.id,t&&!s?.95:e+(n.dataset.n||0)*.13)}}var{$:It}=_d,Xt=It("#ui"),ii=It("#hud"),gh=It("#pops"),qr=It("#stage"),ft=hd;matchMedia("(prefers-reduced-motion: reduce)").matches&&!ft.seen&&(ft.settings.calm=!0);ft.seen=!0;var Xs=()=>hh.store(),Ao=window.GS||{},Le,dt,Pt,xi,_h,$r=[],zs,Ws,dn={},Ke="boot",et=new Qc,je=null,ze=null,Xn=null,Io=!1,Vi=0,oe=null,fn="set",$m="volt",On="",Gs=1,fs=0,Um="",Fm=0;async function Yr(i){let e=++Fm,t=await dm(i.type);if(e!==Fm)return!1;let n=ni("world",i.world),s=dn.world!==i.world||dn.type!==i.type;return dn={...i},_h=t,_h.warm(),Le.setWorld(n),Pt.setWorld(n),dt.setSkin(ni("board",i.board),n.accent),et.world=n,(s||!$r.length)&&($r=(n.tints||[null]).map(r=>{let a=Jc(Le.core);return a.roughness=n.rough??.55,a.metalness=n.metal||0,a.userData.tint=r?new Se(r):null,n.ice&&(a.transparent=!0,a.opacity=.86),a}),It("meta[name=theme-color]").content=n.stages[0][0]),s}function vh(i,{gold:e=!1,twist:t=null,instant:n=!1,hold:s=!1}={}){let r=new Yc(_h,i,$r,{gold:e?zs:null,twist:t});return r.arrive({y:5.4,s:.2},n),r.hold=s,r.group.visible=!s,r.gold=e,r.focus(0,Ws),r.onStart=()=>Pt.part(),r.onLand=()=>{Pt.sweep(),Pt.smoke(new D(0,0,-2.4),4,.24,i.length*.6),Le.hit(.05)},Le.scene.add(r.group),r}function yh(){je&&(je.group.removeFromParent(),je=null)}var yd=new D;function Ym(i){return yd.copy(i).project(Le.camera),[(yd.x*.5+.5)*innerWidth,(-yd.y*.5+.5)*innerHeight]}function xh(i,e,t="",n=620){for(;gh.childElementCount>14;)gh.firstChild.remove();let[s,r]=Ym(e),a=document.createElement("div");a.className="pop "+t,a.textContent=i,gh.append(a);let o=(l,c)=>`translate(${s}px, ${r+l}px) translate(-50%, -50%) scale(${c})`;a.animate([{transform:o(0,.3),opacity:1},{transform:o(-34,1.25),offset:.14},{transform:o(-42,1),offset:.3},{transform:o(-52,1),opacity:1,offset:.75},{transform:o(-70,.9),opacity:0}],{duration:n,easing:"ease-out"}).onfinish=()=>a.remove()}var fh=1,Om=0,MM=new D;function ps(i,e="",t=640){if(t===640&&performance.now()-Om<700)return;Om=performance.now()+(t>640?250:0),fh=-fh;let n=document.createElement("div");n.className="call "+e,n.textContent=i,gh.append(n);let s=Le.insetNow.left,r=innerWidth-s,a=e==="end",o=a?-4:fh*-4+(Math.random()-.5)*3,l=(r-32)/(n.offsetWidth*1.12);l<1&&(n.style.fontSize=parseFloat(getComputedStyle(n).fontSize)*l+"px");let c=Ym(MM.set(0,Oi+Zc*1.05,0))[1],h=a?innerHeight*.36:Math.max(n.offsetHeight*.6+6,c-n.offsetHeight*.5-n.offsetWidth*.05-14),d=a?s+r/2:s+r/2+fh*r*.36,u=(f,p)=>`translate(${d}px, ${h}px) translate(-50%, -50%) rotate(${p}deg) scale(${f})`;if(!a){let f=n.offsetWidth*.56+16;d=Math.max(s+f,Math.min(innerWidth-f,d))}n.animate([{transform:u(2.4,o*2),opacity:0},{transform:u(.92,o),opacity:1,offset:.12},{transform:u(1,o),offset:.22},{transform:u(1.03,o),opacity:1,offset:.8},{transform:u(1.12,o),opacity:0}],{duration:t,easing:"ease-out"}).onfinish=()=>n.remove()}var Bm={slam:["SLAM","CRACK","BOOM","CRUNCH","WHAM"],blast:["KABOOM","BLAM","BOOM"],float:["WHOA","UP UP","LIFT"],party:["POP","YAY","TA-DA"],freeze:["BRRR","SNAP","SHATTER"],overload:["ZAP","BZZT","SURGE","KZZAP"],twister:["WHOOSH","SPIN"],hole:["GULP","SLURP","VWOOP"],fireworks:["OOOH","AAAH","BANG"]},SM={10:"WARM",25:"HOT",50:"BLAZING",75:"MOLTEN",100:"UNREAL",150:"MELTDOWN",200:"INHUMAN"},wM=i=>i[Math.floor(Math.random()*i.length)],bd=new D;function Zm(i,e,t,{combo:n=0,points:s=0,last:r=!1,quiet:a=!1,soft:o=!1,coins:l=0,after:c}={}){dt.press(t,{power:1+Le.heat*.2}),dt.pos(t,bd),dt.skin.arc&&Pt.arcs(bd,dt.skin.pulse),a||et.key(dn.sound,t,n),n>18&&Math.random()<.12+Le.heat*.05&&Pt.popCap(dt.pop(t)),Pt.strike(dn.strike,{from:bd.clone(),aim:()=>i.center(e),glyph:_h.get(t),land:h=>{if(i.dead)return;let d=Pt.impact(i,e,h);if(!a&&!o&&et.hit(n,dn.strike),s&&!r&&n<26&&xh("+"+s,d.clone().setY(i.top()+.1)),!r)return;i.dead=!0;let u=Pt.finish(dn.finish,i,{gold:i.gold});if(dt.slam(.7+Le.heat*.15),Le.slowmo(i.gold?.09:.045),!a&&!o&&et.collapse(dn.finish,Le.heat,dn.sound),s&&xh("+"+s,new D(3.6+Math.random()*1.6,4.1,0),"w",760),l&&(xh("+"+l,new D(-4.4,4.1,0),i.gold?"g w":"g",800),i.gold))for(let f=0;f<6;f++)setTimeout(()=>et.coin(f),f*55);(!a||Math.random()<.6)&&ps(i.gold?"JACKPOT":wM(Bm[dn.finish]||Bm.slam)),c?.()}})}TM();function TM(){_o.prototype.onShatter=()=>{!oe?.quietNow&&!oe?.soft&&et.shatter()}}function qs(i){oe={i:0,done:new Set,clock:0,combo:0,quiet:!1,...i},yh(),Jm(!0)}function Jm(i){je&&!je.dead&&yh();let e=oe.next().toUpperCase();oe.text=e,oe.i=0,oe.done.clear(),je=vh(e,{twist:oe.twist,instant:i}),dt.screen("",e,"",0)}function Zr(i,e=!1,t=-1){if(!oe||!je||je.dead||oe.done.size>=oe.text.length)return!1;let n=t>=0?t:[...oe.text].findIndex((a,o)=>!oe.done.has(o));if(oe.done.has(n))return!1;if(!oe.any&&i!==oe.text[n])return e||(dt.press(i,{good:!1}),et.key(dn.sound,i),je.nudge(n,.4),oe.combo=Math.floor(oe.combo/2)),!1;oe.done.add(n),oe.i=oe.done.size,je.focus([...oe.text].findIndex((a,o)=>!oe.done.has(o)),Ws);let s=oe.i===oe.text.length,r=oe;return oe.combo=Math.min(e?14:60,oe.combo+1),oe.quietNow=e&&oe.quiet,Zm(je,n,i,{combo:oe.combo,last:s,quiet:oe.quietNow,soft:oe.soft,after:()=>setTimeout(()=>{oe===r&&(r.onDone?r.onDone():Jm())},r.onDone?420:r.rest||110)}),oe.ownHeat||(Le.heatGoal=Math.min(e?.9:4,sd(oe.combo))),dt.screen("",oe.text,"",oe.i),!0}var Ed=i=>{let e=0;return()=>i[e++%i.length]},Co=!1;function Ad(i){i!==Co&&(Co=i,document.body.classList.toggle("touch",i))}Ad(matchMedia("(pointer: coarse)").matches);addEventListener("pointerdown",i=>{i.pointerType==="touch"&&Ad(!0)},!0);for(let i of["pointerup","touchend"])addEventListener(i,()=>{Ke!=="boot"&&et.unlock()},!0);var Km=()=>innerWidth<=innerHeight;function jm(){let i=["levels","shop","goals","options","pause"].includes(Ke);Km()?Le.setInset(i?{bottom:innerHeight*.52}:Ke==="menu"?{bottom:Math.min(330,innerHeight*.45),top:30}:Ke==="results"?{top:innerHeight*.45}:{top:innerHeight*.2}):Le.setInset(i?{left:It(".sheet",Xt)?.offsetWidth||Math.min(480,innerWidth*.42),bottom:Ke!=="shop"?0:innerHeight<=560||innerWidth<=760?48:90}:Ke==="menu"?{left:Math.min(400,innerWidth*.36)+34}:Co&&innerHeight<=400?{top:26}:{})}function Wi(i,e){Ke=i,Xt.innerHTML=e,document.body.dataset.screen=i,jm(),fs=0,dt.hint=null}function $s(){Le.orbitGoal={yaw:0,pitch:0},Le.heatGoal=0,Le.darkGoal=0,xi.show(!1),dt.setHeatmap(null),ii.hidden=!0,ze=null,Io=!1,Vi=0}var _i=null;function Ys(){$s(),_i=null,Wi("menu",ud(ft)),Yr(ft.equip).then(()=>{Ke==="menu"&&qs({next:()=>"CLACKDOWN",quiet:!0,bot:3.4})}),et.playing=!0}function EM(i){if(!_i){let e=To.find(t=>t[0][0]===i);if(!e){dt.press(i,{good:!1}),et.key(dn.sound,i),je?.nudge(Math.floor(Math.random()*6),.35);return}Qm(e[0])}Zr(i),Rd(),oe.i&&oe.text[oe.i]}function Qm(i){_i=i,qs({next:()=>i,onDone:()=>RM(i)})}function Rd(){for(let i of Xt.querySelectorAll(".cmd")){let e=i.dataset.cmd,t=e===_i,n=t?oe.i:0;i.classList.toggle("on",t),i.firstChild.innerHTML=`<i>${e[0]}</i>${n>1?`<em>${e.slice(1,n)}</em>`:""}${e.slice(Math.max(1,n))}`}}function km(){_i=null,qs({next:()=>"CLACKDOWN",quiet:!0,bot:3.4}),Rd()}function AM(){let i=oe,e=0,t=setInterval(()=>{if(oe!==i||oe.i>=oe.text.length||e++>20)return clearInterval(t);Zr(oe.text[oe.i]),Rd()},62)}function RM(i){let e=To.find(t=>t[0]===i)[1];e==="levels"?Cd():e==="shop"?bh():e==="goals"?IM():e==="options"?LM():Wr({mode:e})}function Cd(i=oh(ft)){$s(),Gs=i,Wi("levels",fd(ft,i)),Yr(ft.equip).then(()=>{Ke==="levels"&&e0()}),Jr()}function e0(){let i=Vt[Gs-1];qs({next:os(i.pool),twist:i.twist,bot:1.6,quiet:!0}),Le.darkGoal=i.twist==="dark"?.97:0}var zm={set:{gap:.17,rest:520},board:{words:["CLICK","CLACK","THOCK"],gap:.15},world:{words:["COLD","WARM","HOT","BLAZING"],gap:.2},sound:{words:["LISTEN","CLOSELY","RHYTHM"],beat:[.3,.15,.15,.3,.15,.3],soft:!0},strike:{words:["AIM","FIRE","DIRECT","HIT"],gap:.36},finish:{words:["BAM","POW","ZAP","BYE"],gap:.09,rest:950},type:{words:["ABCDEF","GHIJKL","MNOPQR","STUVWXYZ"],gap:.24}},Vs="",Hs=!0,Ro=null,Md=0,Xr=0,ph=[0,0];function bh(){$s(),On=fn==="set"?vo.find(i=>Os(ft,"set",i.id))?.id||$m:ft.equip[fn],Ro=null,Xr=0,Vs="",oe=null,Le.orbitGoal={yaw:0,pitch:0},Mh(),Lo(),Jr()}function Mh(){let i=It(".scroll",Xt)?.scrollTop||0,e=Ke==="shop";Wi("shop",pd(ft,fn,On,Hs)),e&&(It(".sheet").style.animation="none",It(".scroll").scrollTop=i)}async function Lo(i=On){let e=fn,t=e+":"+i,n=It(".deck .now",Xt);if(n&&([n.children[0].textContent,n.children[1].textContent]=wo(ft,e,i)),Xt.querySelectorAll(".row.hot").forEach(a=>a.classList.remove("hot")),Xt.querySelector(`.row[data-id="${i}"]`)?.classList.add("hot"),Vs===t)return;Vs=t;let s=await Yr({...ft.equip,...cs(e,i)});if(Ke!=="shop"||Vs!==t)return;let r=e==="set"?{...zm.set,words:vo.find(a=>a.id===i).words}:zm[e];e==="set"&&($m=i),s||e==="set"||!oe?.any||oe.cat!==e?qs({next:Ed(r.words),...r,cat:e,any:!0,ownHeat:!0,bot:.25}):(oe.clock=.12,oe.bot=.25),fs=9,e==="board"?dt.wave():e==="set"?(Xr=0,dt.wave(),Le.lines(.6),Pt.confetti(new D(0,2.5,-1.5),50,10)):e==="type"?dt.slam(.8):e==="world"&&(Xr=0,Pt.confetti(new D(0,2.5,.5),40,10))}function CM(i){let e=fn==="world"||fn==="set";Xr+=i;let t=Ro??(e?2-2*Math.cos(Xr*.75):.8);Le.heatGoal=t,e&&Ro===null&&(Le.heat=Ni(Le.heat,t,6,i));let n=It(".deck [data-heat]",Xt);n&&Ro===null&&(n.value=Le.heat*25);let s=It(".deck output",Xt),r="x"+Math.min(100,Math.round(-26*Math.log(1-Math.min(.98,Le.heat/4))));s&&s.textContent!==r&&(s.textContent=r),!Gi&&performance.now()-t0>2600&&(Le.orbitGoal={yaw:Math.sin(Xr*.5)*(ft.settings.calm?0:.07),pitch:0}),Hm+=i,(Gm=!Gm)&&Nm(Xt,Hm,ft.settings.calm)}var Gi=null,t0=-1e9,Hm=0,Gm=!1;function PM(){if(!je||je.dead||!oe?.any)return;oe.bot=1.8,fs=0;let i=oe,e=je;[...oe.text].forEach((t,n)=>{oe.done.has(n)||setTimeout(()=>{oe===i&&je===e&&Zr(t,!1,n)},n*38)})}function Jr(){Xt.querySelector(".tabs [aria-selected=true]")?.scrollIntoView({block:"nearest",inline:"nearest"});let i=Xt.querySelector(".row[aria-selected=true]");i&&(i.focus({preventScroll:!0}),i.scrollIntoView({block:"nearest"}))}function IM(){$s(),Wi("goals",md(ft)),qs({next:Ed(["GOALS","COINS","MORE"]),bot:3,quiet:!0})}function LM(){$s(),Wi("options",dh(ft)),qs({next:Ed(["TEST","SOUND","CHECK"]),bot:1.4})}var DM={rush:"Rush",crush:"Crush",daily:"Daily",zen:"Zen",drill:"Tune"},NM={rush:"60 seconds. The clock starts on your first key.",crush:"Every letter pushes the press back up. It gets heavier.",daily:"Twenty-five words, the same ones for everyone today.",zen:"No score. Leave whenever you like with Esc.",drill:""},n0=i=>i.mode==="level"?`${i.level.id}. ${i.level.name}`:DM[i.mode];function Wr(i){Ao.level?.(i.mode==="level"?i.level.id:0),$s(),oe=null,yh(),Pt.clear(),Xn=i;let e=rh[ft.settings.pace];i.goal=0,i.press=!1;let t;if(i.mode==="level"){let n=i.level;i.goal=n.wpm*e,i.press=!!n.boss,i.twist=n.twist,t={next:os(n.pool),total:n.count,press:n.boss?{wpm:n.boss*e}:null},i.intro=n.blurb}else if(i.mode==="rush")t={next:os(ju),time:60};else if(i.mode==="crush")i.press=!0,t={next:os(ju),press:{wpm:14*e,ramp:1.1*e}};else if(i.mode==="daily"){let n=Number(Bs().replaceAll("-","")),s=mo(n);t={next:os($c,s),total:25,rng:mo(n+7)}}else if(i.mode==="zen")t={next:om(),relaxed:!0};else{let n=ch(ft);i.weak=n.length?n:["Q","P","Z"],i.intro=`Words full of ${i.weak.join(", ")}.`,t={next:os(lm(i.weak)),total:18}}ze=new eh(t),Wi("play",""),document.activeElement?.blur(),ii.innerHTML=gd(i,n0(i)),ii.hidden=!1,(!Km()||innerHeight>500)&&ii.insertAdjacentHTML("beforeend",`<div class="intro"><p>${i.intro||(Co&&i.mode==="zen"?"No score. Tap Pause whenever you want to leave.":NM[i.mode])}</p></div>`),Number.isFinite(ze.total)&&(It(".pips",ii).innerHTML="<i></i>".repeat(ze.total)),Le.darkGoal=i.twist==="dark"?.97:0,xi.show(i.press),et.playing=!0,Yr(ft.equip).then(()=>{!ze||Xn!==i||(je=vh(ze.word.text,{gold:ze.word.gold,twist:i.twist}),Po())})}function Po(){if(!ze)return;let i=ze.queue,e=n=>It(n,ii),t=(n,s)=>{let r=e(n);r&&r.textContent!==s&&(r.textContent=s)};if(t(".n1",i[0]?.text||""),t(".n2",i[1]?.text||""),e(".n1").className="n1"+(i[0]?.gold?" g":""),e(".n2").className="n2"+(i[1]?.gold?" g":""),e(".queue").style.visibility=i.length?"":"hidden",Xn.mode!=="zen"){t(".score",ze.score.toLocaleString("en-US"));let n=String(ze.coins);e(".coins").dataset.v!==n&&(e(".coins").dataset.v=n,e(".coins").innerHTML=zi(ze.coins))}else t(".score","");[...e(".pips").children].forEach((n,s)=>n.classList.toggle("f",s<ze.words)),dt.hint=ft.settings.hints&&ze.word?ze.word.text[ze.i]:null,i0(),ze.word&&Um!==ze.word&&(Um=ze.word,It("#live").textContent=ze.word.text.toLowerCase())}function i0(){if(!ze)return;let i=ze.word?.text||"";dt.screen(ze.combo?"x"+ze.combo:"",Xn.twist?i.slice(0,ze.i)+"\xB7".repeat(i.length-ze.i):i,Xn.mode==="zen"||ze.time<1?"":Math.round(ze.wpm)+"",ze.i)}function UM(i){if(!ze||ze.over||Io||!je)return;It(".intro",ii)?.remove();let e=je,t=ze.type(i);if(!t)return;if(t.type==="miss"){dt.press(i,{good:!1}),et.miss(),e.nudge(ze.i,.5),Le.hit(.12),Le.kick.x=.12,t.lost>=5&&xh("-"+t.lost+" combo",e.center(ze.i).setY(e.top()+.3)),Le.heatGoal=ze.heat,Po();return}let n=ze,s=Xn,r=e;if(t.done&&ze.word){je=vh(ze.word.text,{gold:ze.word.gold,twist:s.twist,hold:!0});let o=je;setTimeout(()=>{o.hold=!1,o.group.visible=!0},260)}let a=je;r.focus(t.done?-1:n.i,Ws),Zm(r,t.index,i,{combo:t.combo,points:s.mode==="zen"?0:t.points,last:t.done,coins:t.coins>1?t.coins:0,after:()=>{a!==r&&(a.hold=!1,a.group.visible=!0),t.over&&FM(n,s)}}),Le.heatGoal=s.mode==="zen"?Math.min(1.6,ze.heat*.5):ze.heat,t.milestone&&s.mode!=="zen"&&(Pt.bigNumber("x"+t.milestone),et.milestone(t.milestone),Le.lines(1),setTimeout(()=>ps(SM[t.milestone]||"UNREAL","",900),120),Pt.confetti(new D(0,3,-1),40,11)),Po()}function FM(i,e){dt.hint=null,je=null,e.press?(xi.smash(Pt),et.boom(.7),ps("PRESS BROKEN","end",1300),Le.hit(.9,.8)):ps(i.misses?"CLEAR":"FLAWLESS","end",1200),Pt.confetti(new D(-6,.6,1.4),70,14),Pt.confetti(new D(6,.6,1.4),70,14),Le.lines(1),et.milestone(100),Vi=1.25}function OM(i){dt.hint=null,i==="crushed"?(xi.top=.25,xi.v=-26,Le.hit(1,.6),et.fail(),je&&(je.dead=!0,Pt.finish("slam",je),je=null),ps("CRUSHED","end",1300),setTimeout(()=>{xi.top=3.15+Oi,xi.show(!1)},950)):(et.milestone(50),ps("TIME","end",1200),je&&(je.dead=!0,Pt.finish("slam",je),je=null)),Vi=1.4}function s0(){let i=ze,e=Xn;if(!i)return;if(Vi=0,i.hits<5){e.mode==="level"&&Ao.fail?.(i.over),e.mode==="level"?Cd(e.level.id):Ys();return}let t=i.summary(),n=Pm(ft,t,e);Xs(),e.mode==="level"?n.stars?Ao.win?.(n.stars):Ao.fail?.(t.over):e.mode==="rush"&&Ao.score?.(t.words),$s(),yh(),oe=null,Wi("results",xd(ft,t,n,e,n0(e)));let s=Math.max(1,...Object.values(t.keys).map(l=>l[1]));dt.setHeatmap(Object.fromEntries(Object.entries(t.keys).filter(([,l])=>l[1]).map(([l,c])=>[l,.3+.7*c[1]/s]))),dt.screen("",n.newBest?"NEW BEST":`${t.wpm} WPM`,"",0);let r=It(".pay",Xt),a=0,o=350+(n.stars||0)*220;for(let l=0;l<n.stars;l++)setTimeout(()=>Ke==="results"&&(et.star(l),Le.hit(.2)),330+l*220);n.lines.forEach((l,c)=>setTimeout(()=>{r.isConnected&&(r.querySelector(".tot")?.remove(),r.insertAdjacentHTML("beforeend",`<div class="line"><span>${l.label}</span>${zi(l.coins)}</div>`),a+=l.coins,r.insertAdjacentHTML("beforeend",`<div class="tot">${zi(a)}</div>`),et.coin(c))},o+c*130)),It(".btn",Xt)?.focus({preventScroll:!0})}function Sh(){Ke!=="play"||Vi||!ze||(Io=!0,Wi("pause",dh(ft,!0)),ii.hidden=!0,et.playing=!1,It("[data-act=resume]",Xt).focus())}function r0(){Io=!1,Wi("play",""),ii.hidden=!1,et.playing=!0,document.activeElement?.blur(),Po()}function a0(){let i=Xn;if(Ke==="pause"&&i.mode==="zen"&&ze?.hits>=5){ii.hidden=!0,s0();return}i.mode==="level"?Cd(i.level.id):Ys()}function Sd(i,e){switch(et.unlock(),i!=="cmd"&&et.tick(),i){case"cmd":if(_i===e.dataset.cmd)return;Qm(e.dataset.cmd),AM();break;case"menu":Xs(),Ys();break;case"level":if(Number(e.dataset.id)===Gs&&e.dataset.armed)return Wr({mode:"level",level:Vt[Gs-1]});o0(Number(e.dataset.id));break;case"go":Wr({mode:"level",level:Vt[Gs-1]});break;case"tab":fn=e.dataset.cat,bh();break;case"pick":e.dataset.id===On?Vm():(On=e.dataset.id,Mh(),Jr(),Lo());break;case"buy":Vm();break;case"smash":PM();break;case"auto":Hs=!Hs,e.setAttribute("aria-pressed",Hs),e.textContent="Auto "+(Hs?"on":"off"),Hs&&oe&&(oe.bot=.25,fs=9);break;case"set":{let t=e.dataset.k,n=e.dataset.v;ft.settings[t]=n==="true"?!0:n==="false"?!1:n,Pd(),e.parentElement.querySelectorAll("button").forEach(s=>s.setAttribute("aria-pressed",s===e));break}case"pause":Sh();break;case"resume":r0();break;case"retry":Wr({mode:Xn.mode,level:Xn.level});break;case"quit":a0();break;case"next":Wr({mode:"level",level:Vt[Xn.level.id]});break}}function o0(i){Gs=i,Xt.querySelectorAll(".row").forEach(e=>{let t=Number(e.dataset.id)===i;e.setAttribute("aria-selected",t),t?e.dataset.armed=1:delete e.dataset.armed}),Jr(),e0()}function Vm(){if(us(ft,fn,On))Os(ft,fn,On)||(ld(ft,fn,On),et.buy());else if(Am(ft,fn,On))et.buy(),Pt.confetti(new D(0,2.5,1),110,13),Pt.coinBurst(new D(0,2,1),24),Le.hit(.35,.4),dt.slam(1.4),ps("YOURS","end",1e3),cd(ft).forEach((i,e)=>setTimeout(()=>ps(i.name.toUpperCase(),"",1500),700+e*500));else{et.deny();return}Xs(),Mh(),Jr()}function Pd(){let i=ft.settings;et.volumes(i.sfx,i.music),Le.calm=i.calm,Xs()}function Id(i){fs=0,et.unlock(),Ke==="shop"&&oe&&(oe.bot=1.8),Ke==="play"?UM(i):Ke==="menu"?EM(i):oe?Zr(i):Ke==="results"&&(dt.press(i),et.key(dn.sound,i))}addEventListener("keydown",i=>{if(i.ctrlKey||i.metaKey||i.altKey||Ke==="boot")return;let e=i.key;if(i.isTrusted&&/^[a-zA-Z]$/.test(e)&&Ad(!1),/^[a-zA-Z]$/.test(e)){i.repeat||Id(e.toUpperCase());return}if(!(i.repeat&&!e.startsWith("Arrow"))){if(et.unlock(),e==="Escape"){i.preventDefault(),Ke==="play"?Sh():Ke==="pause"?r0():Ke==="results"?a0():Ke==="menu"?_i&&km():(Xs(),Ys());return}if(e==="Tab"&&["play","results"].includes(Ke)&&!Vi){i.preventDefault(),Sd("retry");return}if(e==="Backspace"&&Ke==="menu"&&_i){km();return}if((e===" "||e===","||e===".")&&!i.target.closest?.("button, input")){i.preventDefault(),dt.press(e),et.key(dn.sound,"G");return}if(e==="Enter"&&!i.target.closest?.("button")){It(".btn:not([disabled])",Xt)?.click();return}if(e==="Enter"&&Ke==="levels"&&i.target.matches?.(".row")){i.preventDefault(),Sd("go");return}if(e.startsWith("Arrow")&&!i.target.matches?.("input")){let t=e==="ArrowDown"?1:e==="ArrowUp"?-1:0,n=e==="ArrowRight"?1:e==="ArrowLeft"?-1:0;if(Ke==="shop")if(i.preventDefault(),n){let s=ls.findIndex(r=>r.id===fn);fn=ls[(s+n+ls.length)%ls.length].id,et.tick(),bh()}else{let s=yo(fn),r=s.findIndex(o=>o.id===On),a=Math.max(0,Math.min(s.length-1,r+t));a!==r&&(On=s[a].id,et.tick(),Mh(),Jr(),Lo())}else if(Ke==="levels"&&t){i.preventDefault();let s=Gs+t;s>=1&&s<=Vt.length&&ah(ft,s)&&(et.tick(),o0(s))}else if(["menu","results","pause"].includes(Ke)){let s=[...Xt.querySelectorAll("button:not([disabled])")],r=s.indexOf(document.activeElement);s[(r+(t||n)+s.length)%s.length]?.focus()}}}});document.addEventListener("click",i=>{let e=i.target.closest("[data-act]");e&&!e.disabled&&Sd(e.dataset.act,e)});Xt.addEventListener("input",i=>{if(i.target.dataset.heat!==void 0){Ro=i.target.value/25;return}let e=i.target.dataset.k;e&&(ft.settings[e]=i.target.value/100,i.target.previousElementSibling.lastElementChild.textContent=i.target.value,Pd())});var mh=new Ba,Wm=new te;qr.addEventListener("pointerdown",i=>{if(Ke==="boot")return;if(et.unlock(),Wm.set(i.clientX/innerWidth*2-1,-(i.clientY/innerHeight)*2+1),mh.setFromCamera(Wm,Le.camera),Ke==="shop"&&je&&!je.dead){let n=je.letters.findIndex(s=>!s.hit&&mh.ray.intersectsBox(new Hn().setFromObject(s.inner)));if(n>=0){oe.bot=1.8,fs=0,Zr(oe.text[n],!1,n);return}}if(Ke==="shop"){Gi={x:i.clientX,y:i.clientY,yaw:Le.orbitGoal.yaw,pitch:Le.orbitGoal.pitch};try{qr.setPointerCapture(i.pointerId)}catch{}}let t=mh.intersectObjects(dt.caps,!1)[0]?.object.userData.key;if(!t){let n=mh.ray.intersectPlane(new Pn(new D(0,1,0),-.7),new D);if(!n)return;let s=.85;for(let[r]of dt.keys){let a=dt.pos(r),o=Math.hypot(a.x-n.x,(a.z-n.z)/dt.group.scale.z);r!==" "&&o<s&&(s=o,t=r)}if(!t)return}/^[A-Z]$/.test(t)?Id(t):(dt.press(t),et.key(dn.sound,"G"))});qr.addEventListener("pointermove",i=>{Gi&&(Le.orbitGoal={yaw:Tn.clamp(Gi.yaw-(i.clientX-Gi.x)*.006,-1.1,1.1),pitch:Tn.clamp(Gi.pitch+(i.clientY-Gi.y)*.004,-.32,.85)})});for(let i of["pointerup","pointercancel"])qr.addEventListener(i,()=>{Gi&&(t0=performance.now()),Gi=null});Xt.addEventListener("pointermove",i=>{if(Ke!=="shop"||i.pointerType!=="mouse"||i.clientX===ph[0]&&i.clientY===ph[1])return;ph[0]=i.clientX,ph[1]=i.clientY;let e=i.target.closest(".row")?.dataset.id||On;clearTimeout(Md),Vs!==fn+":"+e&&(Md=setTimeout(()=>{Ke==="shop"&&(et.unlock(),Lo(e))},110))});qr.addEventListener("pointerenter",()=>{Ke==="shop"&&Vs&&Vs!==fn+":"+On&&(clearTimeout(Md),Lo())});document.addEventListener("visibilitychange",()=>{et.hush(document.hidden),document.hidden&&(Sh(),Xs())});addEventListener("blur",()=>{Ke==="play"&&ze?.started&&Sh()});addEventListener("resize",()=>{Ke!=="boot"&&jm()});var wd=0,Xm=-1;function l0(i){requestAnimationFrame(l0);let e=(i-wd)/1e3;wd=i,Td(Math.min(e,.1),e)}function Td(i,e=0){if(Io)Le.frame(i);else{if(ze&&Ke==="play"&&!Vi){let n=ze.tick(e?Math.min(e,1):i);if(n&&OM(n),i0(),ze.limit){let s=Math.ceil(ze.left);if(s!==Xm){Xm=s;let r=It(".pips",ii);r.innerHTML=`<div class="num clock ${s<=10?"low":""}">${s}</div>`,s<=5&&s>0&&ze.started&&et.tick()}}}if(Vi&&(Vi-=i)<=0&&s0(),Ke==="shop"&&CM(i),oe?.bot&&je&&!je.dead&&!_i&&(Ke!=="shop"||Hs)&&(fs+=i,oe.clock-=i,fs>oe.bot&&oe.clock<=0&&oe.i<oe.text.length)){let n=[...oe.text].findIndex((s,r)=>!oe.done.has(r));oe.clock=oe.beat?oe.beat[n%oe.beat.length]:oe.gap||(oe.quiet?.17:.13),Zr(oe.text[n],!0,n),oe.i===oe.text.length&&(oe.clock=oe.quiet?2.6:.6)}Le.deckGoal=Co&&["play","pause"].includes(Ke)?1:0,dt.stretch(Le.deep);let t=Le.update(i);Pt.update(t),je&&!je.hold&&je.place(i),xi.update(i,ze?ze.gap:1,Le.time)}dt.update(i,Le.heat),et.heat=Ke==="play"?Le.heat:Math.min(1.2,Le.heat);for(let t of $r)t.color.copy(t.userData.tint||Le.letterColor),t.userData.uGlow.value=(1.3+Le.heat*.35)*(1-.5*Le.coreLum);zM(i),Le.render(e)}var BM=new Se("#fff6e4"),kM=new Se("#17131a");function zM(i){let e=a=>[Math.sqrt(a.r),Math.sqrt(a.g),Math.sqrt(a.b)],t=(a,o)=>Math.hypot(a[0]-o[0],a[1]-o[1],a[2]-o[2]),n=[...(je?.gold?[zs]:$r).map(a=>e(a.color)),e(Le.room.material.uniforms.uBg.value)],s=null,r=-1;for(let a of[BM,Le.accent,kM]){let o=e(a),l=Math.min(...n.map(c=>t(o,c)))+(a===qm?.12:0);l>r&&(r=l,s=a)}qm=s,Ws.color.lerp(s,1-Math.exp(-14*i)),Ws.userData.uGlow.value=$r[0].userData.uGlow.value}var qm=null;async function HM(){try{Le=new Gc(qr),Pt=new _o(Le),dt=new Vc(Le.scene),xi=new jc(Le.scene),zs=Jc(new Se("#fff0b0")),zs.color.set("#ffc53d"),zs.metalness=1,zs.roughness=.2,zs.emissive.set("#6a3a00"),Ws=Jc(new Se),Ws.userData.uCore.value=Le.core,await document.fonts.load("900 expanded 60px Archivo"),await Yr(ft.equip),Pd(),wd=performance.now(),Ys(),requestAnimationFrame(l0),It("#boot").classList.add("gone"),setTimeout(()=>It("#boot").remove(),500)}catch(i){console.error(i),It("#boot").innerHTML="<small>Clackdown could not start 3D graphics here. Turn on hardware acceleration in your browser, then reload.</small>"}}location.hash==="#dev"&&(window.clackdown={frames(i){for(let e=0;e<i;e++)Td(1/60)},get s(){return{stage:Le,board:dt,fx:Pt,press:xi,word:je,run:ze,ctx:Xn,demo:oe,screen:Ke,look:dn,save:ft,sound:et}},step:Td,begin:Wr,letter:Id,LEVELS:Vt,wear:Yr,goShop:bh,goMenu:Ys,persist:Xs,show(i){je=vh(i),Po()}});hh.onAccount(()=>{Ke==="menu"&&!_i&&Ys()});HM();
