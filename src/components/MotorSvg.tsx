// Motor desenhado em SVG, separado em 10 peças (ids p-*) que a animação monta no scroll.
// Gerado a partir do desenho original; para trocar por fotos, veja docs/MOTOR.md.
export default function MotorSvg({ oculto }: { oculto?: boolean }) {
  return (
    <svg id="motorSvg" className="h-auto max-h-full w-full overflow-visible" viewBox="0 0 800 560" focusable="false" aria-hidden="true" style={oculto ? { display: "none" } : undefined}>
  
              <defs>
                <linearGradient id="mMetal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5d636b"/><stop offset=".55" stopColor="#3a3e44"/><stop offset="1" stopColor="#24272b"/></linearGradient>
                <linearGradient id="mMetalClaro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#c9ced5"/><stop offset=".5" stopColor="#8e949c"/><stop offset="1" stopColor="#5b6067"/></linearGradient>
                <linearGradient id="mAmbar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffae5c"/><stop offset=".5" stopColor="#ff6b00"/><stop offset="1" stopColor="#c96d12"/></linearGradient>
                <radialGradient id="mChao" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#ff6b00" stopOpacity=".45"/><stop offset="1" stopColor="#ff6b00" stopOpacity="0"/></radialGradient>
                <filter id="mBrilho" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>
                <pattern id="mAletas" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 4h8" stroke="#000" strokeOpacity=".25" strokeWidth="2"/></pattern>
              </defs>
  
              <ellipse className="m-chao" cx="400" cy="526" rx="330" ry="26" fill="url(#mChao)"/>
              <path className="m-aura" d="M210 150H590V506H210Z" fill="#ff6b00" opacity="0" filter="url(#mBrilho)"/>
  
              {/* 1. Bloco */}
              <g id="p-bloco" className="m-peca">
                <path d="M220 262H580L592 280V430L580 444H220L208 430V280Z" fill="url(#mMetal)" stroke="#6b7078" strokeWidth="2"/>
                <g fill="#121417" stroke="#3a3e44" strokeWidth="2">
                  <rect x="233" y="270" width="64" height="122" rx="4"/><rect x="313" y="270" width="64" height="122" rx="4"/>
                  <rect x="393" y="270" width="64" height="122" rx="4"/><rect x="473" y="270" width="64" height="122" rx="4"/>
                </g>
                <rect x="208" y="398" width="384" height="32" fill="url(#mAletas)"/>
                <g fill="#8e949c"><circle cx="232" cy="437" r="3"/><circle cx="280" cy="437" r="3"/><circle cx="328" cy="437" r="3"/><circle cx="376" cy="437" r="3"/><circle cx="424" cy="437" r="3"/><circle cx="472" cy="437" r="3"/><circle cx="520" cy="437" r="3"/><circle cx="568" cy="437" r="3"/></g>
              </g>
  
              {/* 2. Virabrequim */}
              <g id="p-vira" className="m-peca">
                <path d="M222 418H578" stroke="url(#mMetalClaro)" strokeWidth="10" strokeLinecap="round"/>
                <g className="m-contrapesos" fill="url(#mMetalClaro)" stroke="#2a2d31" strokeWidth="1.5">
                  <path d="M243 418a22 22 0 0 1 44 0z"/><path d="M323 418a22 22 0 0 0 44 0z"/><path d="M403 418a22 22 0 0 0 44 0z"/><path d="M483 418a22 22 0 0 1 44 0z"/>
                </g>
              </g>
  
              {/* 3. Pistões e bielas (cada um entra separado) */}
              <g id="p-pistoes" className="m-peca">
                <g className="pistao"><path d="M265 322V410" stroke="#7d838b" strokeWidth="12" strokeLinecap="round"/><rect x="236" y="292" width="58" height="40" rx="5" fill="url(#mMetalClaro)"/><path d="M238 300h54M238 306h54" stroke="#4a4e54" strokeWidth="2"/><circle cx="265" cy="320" r="4" fill="#2a2d31"/></g>
                <g className="pistao"><path d="M345 322V410" stroke="#7d838b" strokeWidth="12" strokeLinecap="round"/><rect x="316" y="292" width="58" height="40" rx="5" fill="url(#mMetalClaro)"/><path d="M318 300h54M318 306h54" stroke="#4a4e54" strokeWidth="2"/><circle cx="345" cy="320" r="4" fill="#2a2d31"/></g>
                <g className="pistao"><path d="M425 322V410" stroke="#7d838b" strokeWidth="12" strokeLinecap="round"/><rect x="396" y="292" width="58" height="40" rx="5" fill="url(#mMetalClaro)"/><path d="M398 300h54M398 306h54" stroke="#4a4e54" strokeWidth="2"/><circle cx="425" cy="320" r="4" fill="#2a2d31"/></g>
                <g className="pistao"><path d="M505 322V410" stroke="#7d838b" strokeWidth="12" strokeLinecap="round"/><rect x="476" y="292" width="58" height="40" rx="5" fill="url(#mMetalClaro)"/><path d="M478 300h54M478 306h54" stroke="#4a4e54" strokeWidth="2"/><circle cx="505" cy="320" r="4" fill="#2a2d31"/></g>
              </g>
  
              {/* 4. Cárter */}
              <g id="p-carter" className="m-peca">
                <path d="M228 444H572L550 498Q547 506 538 506H262Q253 506 250 498Z" fill="url(#mMetal)" stroke="#6b7078" strokeWidth="2"/>
                <path d="M262 470H538" stroke="#000" strokeOpacity=".3" strokeWidth="2"/>
                <circle cx="400" cy="500" r="5" fill="url(#mAmbar)"/>
              </g>
  
              {/* 5. Junta do cabeçote */}
              <g id="p-junta" className="m-peca">
                <rect x="212" y="253" width="376" height="9" rx="2" fill="url(#mAmbar)"/>
                <g fill="#0a0a0a" opacity=".7"><circle cx="265" cy="257.5" r="2.5"/><circle cx="345" cy="257.5" r="2.5"/><circle cx="425" cy="257.5" r="2.5"/><circle cx="505" cy="257.5" r="2.5"/></g>
              </g>
  
              {/* 6. Cabeçote e válvulas */}
              <g id="p-cabecote" className="m-peca">
                <path d="M218 198H582L590 212V253H210V212Z" fill="url(#mMetal)" stroke="#6b7078" strokeWidth="2"/>
                <g fill="#9aa0a8">
                  <rect x="249" y="220" width="9" height="28" rx="2"/><rect x="272" y="220" width="9" height="28" rx="2"/>
                  <rect x="329" y="220" width="9" height="28" rx="2"/><rect x="352" y="220" width="9" height="28" rx="2"/>
                  <rect x="409" y="220" width="9" height="28" rx="2"/><rect x="432" y="220" width="9" height="28" rx="2"/>
                  <rect x="489" y="220" width="9" height="28" rx="2"/><rect x="512" y="220" width="9" height="28" rx="2"/>
                </g>
              </g>
  
              {/* 7. Comando de válvulas */}
              <g id="p-comando" className="m-peca">
                <path d="M224 208H576" stroke="url(#mMetalClaro)" strokeWidth="7" strokeLinecap="round"/>
                <g fill="#c9ced5" stroke="#2a2d31"><ellipse cx="253" cy="208" rx="7" ry="10"/><ellipse cx="277" cy="208" rx="7" ry="10"/><ellipse cx="333" cy="208" rx="7" ry="10"/><ellipse cx="357" cy="208" rx="7" ry="10"/><ellipse cx="413" cy="208" rx="7" ry="10"/><ellipse cx="437" cy="208" rx="7" ry="10"/><ellipse cx="493" cy="208" rx="7" ry="10"/><ellipse cx="517" cy="208" rx="7" ry="10"/></g>
              </g>
  
              {/* 8. Correia dentada e polias */}
              <g id="p-correia" className="m-peca">
                <path d="M120 205L130 418A30 30 0 0 0 190 418L208 312L200 205A40 40 0 0 0 120 205Z" fill="none" stroke="#151515" strokeWidth="9" strokeLinejoin="round"/>
                <path d="M120 205L130 418A30 30 0 0 0 190 418L208 312L200 205A40 40 0 0 0 120 205Z" fill="none" stroke="#ff6b00" strokeWidth="2" strokeDasharray="3 5" opacity=".8"/>
                <g className="m-polia"><circle cx="160" cy="205" r="38" fill="url(#mMetalClaro)" stroke="#2a2d31" strokeWidth="2"/><circle cx="160" cy="205" r="30" fill="none" stroke="#2a2d31" strokeWidth="2" strokeDasharray="4 4"/><circle cx="160" cy="205" r="7" fill="#2a2d31"/></g>
                <g className="m-polia"><circle cx="160" cy="418" r="28" fill="url(#mMetalClaro)" stroke="#2a2d31" strokeWidth="2"/><circle cx="160" cy="418" r="6" fill="#2a2d31"/></g>
                <circle cx="204" cy="312" r="12" fill="#c9ced5" stroke="#2a2d31" strokeWidth="2"/>
              </g>
  
              {/* 9. Ignição: bobinas + tampa de válvulas com a marca */}
              <g id="p-tampa" className="m-peca">
                <path d="M232 198L244 152Q248 144 258 144H542Q552 144 556 152L568 198Z" fill="url(#mAmbar)" stroke="#8a4c0c" strokeWidth="2"/>
                <path d="M262 160H538M258 176H542" stroke="#8a4c0c" strokeOpacity=".5" strokeWidth="2"/>
                <text x="400" y="190" textAnchor="middle" fontFamily="Orbitron, Arial Black, sans-serif" fontWeight="900" fontSize="18" letterSpacing="6" fill="#2a1604">LEVI</text>
                <g className="m-bobinas">
                  <g><rect x="256" y="104" width="18" height="44" rx="3" fill="#1d1f22" stroke="#ff6b00" strokeWidth="1.5"/><rect x="252" y="98" width="26" height="10" rx="2" fill="#2a2d31"/></g>
                  <g><rect x="336" y="104" width="18" height="44" rx="3" fill="#1d1f22" stroke="#ff6b00" strokeWidth="1.5"/><rect x="332" y="98" width="26" height="10" rx="2" fill="#2a2d31"/></g>
                  <g><rect x="416" y="104" width="18" height="44" rx="3" fill="#1d1f22" stroke="#ff6b00" strokeWidth="1.5"/><rect x="412" y="98" width="26" height="10" rx="2" fill="#2a2d31"/></g>
                  <g><rect x="496" y="104" width="18" height="44" rx="3" fill="#1d1f22" stroke="#ff6b00" strokeWidth="1.5"/><rect x="492" y="98" width="26" height="10" rx="2" fill="#2a2d31"/></g>
                </g>
              </g>
  
              {/* 10. Admissão, alternador e filtro de óleo */}
              <g id="p-final" className="m-peca">
                <g className="m-coletor">
                  <path d="M590 214C606 214 610 200 622 196M590 232C610 232 614 246 622 250M590 248C606 260 614 290 622 300" fill="none" stroke="url(#mMetalClaro)" strokeWidth="10" strokeLinecap="round"/>
                  <rect x="616" y="172" width="72" height="150" rx="20" fill="url(#mMetal)" stroke="#6b7078" strokeWidth="2"/>
                  <circle cx="652" cy="344" r="22" fill="#1d1f22" stroke="#ff6b00" strokeWidth="3"/>
                  <path d="M652 326V362" stroke="#ff6b00" strokeWidth="3"/>
                </g>
                <g className="m-alternador">
                  <circle cx="78" cy="322" r="32" fill="url(#mMetal)" stroke="#6b7078" strokeWidth="2"/>
                  <path d="M54 322h48M78 298v48M61 305l34 34M95 305l-34 34" stroke="#9aa0a8" strokeWidth="2"/>
                  <circle cx="78" cy="322" r="9" fill="url(#mAmbar)"/>
                </g>
                <g className="m-filtro">
                  <rect x="596" y="352" width="42" height="66" rx="9" fill="url(#mAmbar)" stroke="#8a4c0c" strokeWidth="2"/>
                  <path d="M600 364h34M600 374h34M600 384h34M600 394h34M600 404h34" stroke="#8a4c0c" strokeOpacity=".55" strokeWidth="2"/>
                </g>
              </g>
                </svg>
  );
}
