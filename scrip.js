## /* =========================================================================
COTADOR LIZ PRO  ―  Painel de Cálculo de Frete

⚙️  TODOS OS VALORES EDITÁVEIS ESTÃO NESTE BLOCO “CONFIG”.
Para atualizar tabela ANTT, distâncias, pedágios, sacos por tonelada
ou preço FOB padrão, basta alterar os números abaixo.
========================================================================= */

const CONFIG = {

```
// -------- Padrões gerais --------
defaults: {
    sacksPerTon: 20,     // Quantos sacos cabem em 1 tonelada
    fobPrice: 22.85,     // Preço FOB padrão (R$ por saco)
    margin: 0,           // Margem/acréscimo padrão (%)
    axles: "6"           // Perfil de veículo padrão
},

/* -------- Tabela ANTT (Carga Geral) --------
   Coeficientes oficiais por nº de eixos.
   coef    = R$/km de deslocamento (CCD)
   loading = R$ de carga e descarga (CC)
   tons    = capacidade média da composição em toneladas
   Fonte: planilha LIZ - Calculo Piso Frete                                */
trucks: {
    "2": { coef: 3.6735, loading: 417.95, tons: 12 },
    "3": { coef: 4.6502, loading: 509.43, tons: 18 },
    "4": { coef: 5.3306, loading: 559.08, tons: 24 },
    "5": { coef: 6.0112, loading: 610.08, tons: 28 },
    "6": { coef: 6.7301, loading: 660.12, tons: 32 },
    "7": { coef: 7.3085, loading: 752.64, tons: 38 },
    "9": { coef: 8.2680, loading: 815.30, tons: 48 }
},

/* -------- Destinos --------
   Cada destino tem:
     label         → nome exibido no menu
     km            → distância em quilômetros
     tolls         → pedágio (R$) por nº de eixos
     tracaoImposto → tarifa contratada de tração+imposto (R$ / ton)
                     por nº de eixos. Use {} se não houver.
                     OBS: Esse valor é apenas COMPARATIVO no extrato;
                     o preço final usa a fórmula ANTT.                  */
destinations: {
    "BSB": {
        label: "Brasília - DF",
        km: 730,
        tolls: { "6": 413.40, "7": 482.30, "9": 620.10 },
        tracaoImposto: {}
    },
    "GO":  {
        label: "Cidade Ocidental - GO",
        km: 690,
        tolls: { "6": 413.40, "7": 482.30, "9": 620.10 },
        tracaoImposto: { "6": 215, "7": 211, "9": 196 }
    },
    "GYN": {
        label: "Goiânia / Entorno - GO",
        km: 880,
        tolls: { "6": 466.80, "7": 544.60, "9": 700.20 },
        tracaoImposto: { "6": 215, "7": 211, "9": 196 }
    },
    "APS": {
        label: "Anápolis - GO",
        km: 825,
        tolls: { "6": 457.80, "7": 534.10, "9": 686.70 },
        tracaoImposto: { "6": 215, "7": 211, "9": 196 }
    },
    "ITB": {
        label: "Itumbiara - GO",
        km: 696,
        tolls: { "6": 532.80, "7": 621.60, "9": 799.20 },
        tracaoImposto: { "6": 215, "7": 211, "9": 196 }
    },
    "RV":  {
        label: "Rio Verde - GO",
        km: 900,
        tolls: { "6": 532.80, "7": 621.60, "9": 799.20 },
        tracaoImposto: { "6": 215, "7": 211, "9": 196 }
    },
    "SC":  {
        label: "Senador Canedo - GO",
        km: 900,
        tolls: { "6": 532.80, "7": 621.60, "9": 799.20 },
        tracaoImposto: { "6": 215, "7": 211, "9": 196 }
    },
    "CN":  {
        label: "Caldas Novas - GO",
        km: 730,
        tolls: { "6": 495.00, "7": 577.50, "9": 742.50 },
        tracaoImposto: { "6": 215, "7": 211, "9": 196 }
    }
}
```

};

/* =========================================================================
FIM DO BLOCO EDITÁVEL — daqui pra baixo é a lógica do app.
========================================================================= */

// ––––– Captura dos elementos –––––
const els = {
dest:        document.getElementById(‘destination’),
km:          document.getElementById(‘km’),
toll:        document.getElementById(‘toll’),
axles:       document.getElementById(‘truck-axles’),
ccd:         document.getElementById(‘ccd’),
cc:          document.getElementById(‘cc’),
tons:        document.getElementById(‘tons’),
sacksPerTon: document.getElementById(‘sacks-per-ton’),
tracao:      document.getElementById(‘tracao’),
fob:         document.getElementById(‘fob-price’),
margin:      document.getElementById(‘margin’),

```
outDist:     document.getElementById('out-dist'),
outTotal:    document.getElementById('out-total-freight'),
outFreTon:   document.getElementById('out-freight-ton'),
outFreSack:  document.getElementById('out-freight-sack'),
outTracao:   document.getElementById('out-tracao'),

finalPrice:  document.getElementById('final-price'),
btnShare:    document.getElementById('btn-share'),
btnReset:    document.getElementById('btn-reset')
```

};

// ––––– Utilitários –––––
const formatBRL = (val) =>
(Number.isFinite(val) ? val : 0)
.toLocaleString(‘pt-BR’, { style: ‘currency’, currency: ‘BRL’ });

const num = (input, fallback = 0) => {
const v = parseFloat(String(input.value).replace(’,’, ‘.’));
return Number.isFinite(v) ? v : fallback;
};

// ––––– Popular menus a partir do CONFIG –––––
function populateDropdowns() {
// Destinos
els.dest.innerHTML = ‘<option value="">Digitação Manual…</option>’;
Object.entries(CONFIG.destinations).forEach(([key, d]) => {
const opt = document.createElement(‘option’);
opt.value = key;
opt.textContent = d.label;
els.dest.appendChild(opt);
});

```
// Perfis de eixo
els.axles.innerHTML = '';
Object.keys(CONFIG.trucks).forEach(key => {
    const opt = document.createElement('option');
    opt.value = key;
    opt.textContent = `${key} Eixos`;
    if (key === CONFIG.defaults.axles) opt.selected = true;
    els.axles.appendChild(opt);
});
```

}

// ––––– Aplicação de presets –––––
function applyDestination() {
const dKey = els.dest.value;
const aKey = els.axles.value;
if (!dKey) return calculate();

```
const d = CONFIG.destinations[dKey];
els.km.value = d.km;
// Se não houver pedágio cadastrado pra esse perfil, deixa zero
els.toll.value = (d.tolls && d.tolls[aKey] != null) ? d.tolls[aKey] : 0;
// Tração contratada (referência) por eixo
els.tracao.value = (d.tracaoImposto && d.tracaoImposto[aKey] != null)
                   ? d.tracaoImposto[aKey]
                   : 0;
calculate();
```

}

function applyTruckProfile() {
const aKey = els.axles.value;
const t = CONFIG.trucks[aKey];
if (!t) return calculate();

```
els.ccd.value  = t.coef;
els.cc.value   = t.loading;
els.tons.value = t.tons;

// Atualiza pedágio se um destino estiver selecionado
if (els.dest.value) applyDestination();
else calculate();
```

}

// ––––– Motor de cálculo (espelha a planilha) –––––
function calculate() {
const km          = num(els.km);
const toll        = num(els.toll);
const ccd         = num(els.ccd);
const cc          = num(els.cc);
const tons        = num(els.tons, 0);
const sacksPerTon = num(els.sacksPerTon, CONFIG.defaults.sacksPerTon);
const tracaoTon   = num(els.tracao);     // R$ por tonelada (extra)
const fob         = num(els.fob);
const margin      = num(els.margin);

```
// Sem dados essenciais → zera tudo
if (km <= 0 || ccd <= 0 || tons <= 0 || sacksPerTon <= 0) {
    els.outDist.textContent =
    els.outTotal.textContent =
    els.outFreTon.textContent =
    els.outFreSack.textContent =
    els.outTracao.textContent = "R$ 0,00";
    els.finalPrice.textContent = "R$ 0,00";
    els.btnShare.disabled = true;
    return;
}

// 1. Frete de deslocamento (KM × CCD)
const freteDeslocamento = km * ccd;

// 2. Frete total (deslocamento + carga/descarga + pedágio)
const freteTotal = freteDeslocamento + cc + toll;

// 3. Frete por tonelada e por saco (parte ANTT)
const fretePorTon  = freteTotal / tons;
const fretePorSaco = fretePorTon / sacksPerTon;

// 4. Tração + Imposto por saco (informativo / comparativo)
//    A planilha usa essa coluna como REFERÊNCIA da tarifa contratada,
//    não soma no preço final. Quem manda é o frete ANTT.
const tracaoPorSaco = tracaoTon / sacksPerTon;

// 5. Preço final ao cliente (por saco)
//    = FOB + frete/saco (ANTT), com margem aplicada
const baseCost = fob + fretePorSaco;
const finalPrice = baseCost * (1 + margin / 100);

// ---------- Renderização ----------
els.outDist.textContent    = formatBRL(freteDeslocamento);
els.outTotal.textContent   = formatBRL(freteTotal);
els.outFreTon.textContent  = formatBRL(fretePorTon);
els.outFreSack.textContent = formatBRL(fretePorSaco);
els.outTracao.textContent  = formatBRL(tracaoPorSaco);
els.finalPrice.textContent = formatBRL(finalPrice);

els.btnShare.disabled = false;
```

}

// ––––– Listeners –––––
els.dest.addEventListener(‘change’, applyDestination);
els.axles.addEventListener(‘change’, applyTruckProfile);

[els.km, els.toll, els.ccd, els.cc, els.tons,
els.sacksPerTon, els.tracao, els.fob, els.margin]
.forEach(input => {
input.addEventListener(‘input’, () => {
// Se o usuário mexer manualmente em rota, desliga o atalho de destino
if (input === els.km || input === els.toll || input === els.tracao) {
els.dest.value = “”;
}
// Se mexer nos parâmetros de veículo, desliga o atalho de eixo
if (input === els.ccd || input === els.cc || input === els.tons) {
els.axles.value = “”;
}
calculate();
});
});

// ––––– Compartilhar via WhatsApp –––––
els.btnShare.addEventListener(‘click’, () => {
const destLabel = els.dest.value
? CONFIG.destinations[els.dest.value].label
: ‘Rota personalizada’;

```
const text =
```

`*Cotação Comercial - LIZ*
Destino: ${destLabel}
Distância: ${els.km.value} km
Carga: ${els.tons.value} ton

Frete/Ton: ${els.outFreTon.textContent}
Frete/Saco: ${els.outFreSack.textContent}
FOB/Saco: ${formatBRL(num(els.fob))}

*VALOR FINAL: ${els.finalPrice.textContent} / saco*`;

```
window.open(
    `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`,
    '_blank'
);
```

});

// ––––– Reset –––––
if (els.btnReset) {
els.btnReset.addEventListener(‘click’, () => {
els.dest.value = “”;
els.axles.value = CONFIG.defaults.axles;
els.sacksPerTon.value = CONFIG.defaults.sacksPerTon;
els.fob.value = CONFIG.defaults.fobPrice;
els.margin.value = CONFIG.defaults.margin;
els.tracao.value = 0;
applyTruckProfile();
els.km.value = “”;
els.toll.value = “”;
calculate();
});
}

// ––––– Inicialização –––––
populateDropdowns();
// Carrega defaults no perfil de veículo, sem destino preenchido
applyTruckProfile();
els.km.value = “”;
els.toll.value = “”;
els.sacksPerTon.value = CONFIG.defaults.sacksPerTon;
els.fob.value = CONFIG.defaults.fobPrice;
els.margin.value = CONFIG.defaults.margin;
els.tracao.value = 0;
calculate();

// ––––– PWA / Service Worker –––––
if (‘serviceWorker’ in navigator) {
window.addEventListener(‘load’, () => {
navigator.serviceWorker.register(‘sw.js’).catch(() => {
/* offline opcional, falha silenciosa em dev */
});
});
}