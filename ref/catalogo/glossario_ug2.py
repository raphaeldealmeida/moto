"""Glossário inglês -> português do catálogo de peças da Bajaj (UG2), para as fichas novas de ug2.py.
Tradução AUTOMÁTICA por palavra (e por algumas expressões): toda ficha criada com ela leva a pendência "traduzir: revisar".
Palavra que não está aqui fica como no catálogo (códigos, cotas e siglas de cor)."""
import re

TITULOS_PT = {
    "1": "Tampa do cabeçote", "2": "Cabeçote", "3": "Válvulas", "4": "Comando e tensor", "5": "Bloco do cilindro e pistão",
    "6": "Virabrequim", "7": "Transmissão (câmbio)", "8": "Tambor seletor e garfos", "9": "Mecanismo de troca de marcha",
    "10": "Motor: carcaça direita", "11": "Carcaça esquerda", "12": "Balanceador, engrenagem intermediária e bomba d'água",
    "13": "Bomba de óleo", "14": "Radiador", "15": "Tampa da embreagem", "16": "Tampa do magneto", "17": "Embreagem",
    "18": "Corpo de borboleta", "19": "Caixa do filtro de ar", "20": "Escapamento", "21": "Motor de partida",
    "22": "Magneto, CDI e bobina de ignição", "23": "Banco e trava do banco", "24": "Suportes do motor",
    "25": "Quadro e acessórios do quadro", "26": "Balança e amortecedor traseiro", "27": "Pedaleira do garupa e suportes",
    "28": "Paralamas dianteiro e traseiro", "29": "Cavalete e pezinho", "30": "Pneu, câmara e aro", "31": "Cubo dianteiro",
    "32": "Cilindro mestre dianteiro", "33": "Freio a disco dianteiro", "34": "Cubo traseiro", "35": "Freio a disco traseiro",
    "36": "Pedal do freio traseiro", "37": "Sistema ABS", "38": "Guidão e comandos", "39": "Garfo dianteiro",
    "40": "Carenagens do radiador", "41": "Tanque, tampa e bomba de combustível", "42": "Tampas do tanque, laterais e do banco",
    "43": "Painel", "44": "Cabos de comando", "45": "Protetor da corrente e quilha", "46": "Farol e carenagem",
    "47": "Piscas e lanterna traseira", "48": "Suporte da placa", "49": "Equipamentos elétricos", "50": "Bateria e ECU",
    "51": "Tampas laterais e rabeta", "52": "Kit de ferramentas", "53": "Acessórios e alça traseira",
    "54": "Peças pintadas e adesivos", "55": "Peças fundidas pintadas",
}

# expressões primeiro (maiúsculas, com espaço)
FRASES = [
    ("O RING", "anel O"), ("SEAT COWL", "rabeta do banco"), ("SIDE COVER", "tampa lateral"), ("TANK COVER", "tampa do tanque"),
    ("NUMBER PLATE", "placa"), ("HEAD LAMP", "farol"), ("TAIL LAMP", "lanterna traseira"), ("FRONT FENDER", "paralama dianteiro"),
    ("REAR FENDER", "paralama traseiro"), ("CHAIN CASE", "protetor da corrente"), ("BELLY PAN", "quilha"), ("FUEL TANK", "tanque de combustível"),
    ("FUEL PUMP", "bomba de combustível"), ("OIL FILTER", "filtro de óleo"), ("SPARK PLUG", "vela"), ("CIRCLIP", "trava elástica"),
    ("SPEED SENSOR", "sensor de velocidade"), ("THROTTLE BODY", "corpo de borboleta"), ("AIR FILTER", "filtro de ar"),
    ("CABLE TIE", "abraçadeira de nylon"), ("TIE ROD", "terminal"), ("SIDE STAND", "cavalete lateral"), ("MAIN STAND", "cavalete central"),
    ("MASTER CYLINDER", "cilindro mestre"), ("BRAKE PAD", "pastilha de freio"), ("BRAKE LEVER", "manete do freio"),
    ("DRIVEN SPROCKET", "coroa"), ("CHAIN ADJUSTER", "esticador da corrente"), ("STEERING STEM", "coluna de direção"),
    ("CRANK CASE", "carcaça"), ("CONNECTING ROD", "biela"), ("FUEL INJECTOR", "injetor"),
]
PALAVRAS = {
    "BOLT": "parafuso", "KIT": "kit", "LH": "esq.", "RH": "dir.", "DECAL": "adesivo", "DCL": "adesivo", "COVER": "tampa", "FLANGED": "flangeado",
    "FLANGE": "flange", "ASSEMBLY": "conjunto", "ASSLY": "conjunto", "ASSY": "conjunto", "BLACK": "preto", "BLK": "preto", "BLAK": "preto",
    "TANK": "tanque", "SIDE": "lateral", "WASHER": "arruela", "SATIN": "acetinado", "SEAT": "banco", "SCREW": "parafuso", "NUT": "porca",
    "BRACKET": "suporte", "BKT": "suporte", "BRAC": "suporte", "PLATE": "placa", "REAR": "traseiro", "RED": "vermelho", "STEP": "degrau",
    "CLUTCH": "embreagem", "PLAIN": "lisa", "PAN": "sextavado chato", "SOCKET": "soquete", "SPRING": "mola", "CLAMP": "abraçadeira",
    "FRONT": "dianteiro", "COWL": "rabeta", "RING": "anel", "OIL": "óleo", "BALL": "esfera", "HEX": "sextavado", "TUBE": "tubo", "DAMPER": "amortecedor",
    "HOLDER": "suporte", "GREY": "cinza", "GRAY": "cinza", "MASK": "máscara", "WHITE": "branco", "HEAD": "cabeçote", "BEARING": "rolamento",
    "GEAR": "engrenagem", "COLLAR": "espaçador", "CABLE": "cabo", "TOP": "superior", "WHEEL": "roda", "BAND": "cinta", "BLUE": "azul", "PIPE": "tubo",
    "WITH": "com", "WITHOUT": "sem", "HOSE": "mangueira", "SWITCH": "interruptor", "SWICHE": "interruptor", "NEUTRA": "ponto morto", "BATTERY": "bateria",
    "GASKET": "junta", "CROSS": "cruzada", "FORK": "garfo", "LEVER": "alavanca", "SEAL": "retentor", "PUMP": "bomba", "TRUSS": "abaulado",
    "TAPE": "fita", "FENDER": "paralama", "BRAKE": "freio", "GROMMET": "passa-fio", "CASE": "caixa", "COCKTAIL": "vinho", "WINE": "vinho",
    "UNIT": "unidade", "PLUG": "plugue", "PIN": "pino", "DIA": "diâmetro", "NUMBER": "número", "INDICATOR": "pisca", "PEWTER": "estanho",
    "PWTR": "estanho", "CHAIN": "corrente", "SPROCKET": "pinhão", "SHAFT": "eixo", "DRIVEN": "movida", "SMALL": "pequena", "SMAL": "pequena",
    "CLEARANCE": "folga", "LOCK": "trava", "SENSOR": "sensor", "FRAME": "quadro", "TAPPING": "autoatarraxante", "MAIN": "principal",
    "FOAM": "espuma", "STAND": "cavalete", "CYL": "cilindro", "CYLINDER": "cilindro", "HANDLE": "guidão", "INNER": "interno", "OUTER": "externo",
    "LAMP": "lâmpada", "FAIRING": "carenagem", "ECU": "ECU", "EBONY": "ébano", "SLEEVE": "luva", "SHIFT": "troca", "TIE": "amarra",
    "COMP": "completo", "FAN": "ventoinha", "FIXING": "fixação", "CLIP": "presilha", "BREATHER": "respiro", "HARNESS": "chicote",
    "STEERING": "direção", "RELAY": "relé", "PAD": "coxim", "PILLION": "garupa", "PILLON": "garupa", "FOOTREST": "pedaleira", "MAT": "tapete",
    "CARRIER": "suporte", "TCVR": "tampa do tanque", "PEARL": "pérola", "MET": "metálico", "METALLIC": "metálico", "STOPPER": "batente",
    "CAMSHAFT": "comando", "GUIDE": "guia", "SPACER": "espaçador", "PISTON": "pistão", "SNAP": "trava", "BUSH": "bucha", "THK": "espessura",
    "THICK": "espessura", "OUTPUT": "saída", "DRIVE": "acionamento", "CHANGE": "troca", "ROD": "haste", "DUST": "poeira", "JOINT": "junta",
    "CRANKCASE": "carcaça", "CAP": "tampa", "FILTER": "filtro", "WATER": "água", "ROTOR": "rotor", "THIN": "fina", "EXPANSION": "expansão",
    "DRAIN": "dreno", "MAGNETO": "magneto", "SPEED": "velocidade", "STATOR": "estator", "PRESSURE": "pressão", "JUDDER": "amortecedor de torção",
    "INJECTOR": "injetor", "CONNECTOR": "conector", "THROTTLE": "borboleta", "THROTLE": "borboleta", "CONNECTING": "de ligação", "MUFFLER": "silencioso",
    "MOUNTING": "fixação", "MTG": "fixação", "SHIELD": "protetor", "HT": "alta tensão", "COIL": "bobina", "LATCH": "trinco", "VALVE": "válvula",
    "PURGE": "purga", "CAGE": "gaiola", "RUBER": "borracha", "RUBBER": "borracha", "RIDER": "piloto", "HARDWARE": "ferragens", "FLAP": "aba",
    "PROTECTOR": "protetor", "NYLOC": "autotravante", "ABS": "ABS", "FR": "dianteiro", "MASTER": "mestre", "GRIP": "manopla", "CONTROL": "comando",
    "AXLE": "eixo", "ADD": "adicional", "ON": "", "INSTRUMENT": "instrumento", "CLUSTER": "painel", "STRUCTURE": "estrutura", "LENGTH": "comprimento",
    "REFLECTOR": "refletor", "REFLEX": "refletor", "FUSE": "fusível", "ROLL": "rolo", "OVER": "sobre", "GUARD": "protetor", "LEG": "perna",
    "GRAB": "alça", "INJECTION": "injeção", "ENG": "motor", "ENGINE": "motor", "STAY": "estai", "COLOUR": "cor", "SHROUD": "carenagem",
    "COOLER": "arrefecedor", "THERMOSTAT": "termostato", "SPARK": "faísca", "INTAKE": "admissão", "SLACK": "folga", "INTERNAL": "interno",
    "SILENT": "silencioso", "BLOCK": "bloco", "CONICAL": "cônica", "CRANKSHAFT": "virabrequim", "HOUSING": "alojamento", "KEY": "chaveta",
    "WOODRUFF": "Woodruff", "BIG": "maior", "END": "extremidade", "SPECIAL": "especial", "SECOND": "segunda", "THIRD": "terceira", "FIFTH": "quinta",
    "SIXTH": "sexta", "ARM": "braço", "WITHNUT": "com porca", "TORSION": "torção", "BALANCER": "balanceador", "DOME": "abaulada", "MESH": "tela",
    "STRAINER": "filtro de tela", "EXTERNAL": "externo", "PASS": "passagem", "WINDOW": "visor", "GUAGE": "medidor", "GAUGE": "medidor", "MAG": "magneto",
    "LABEL": "etiqueta", "JET": "gicleur", "COLLARED": "com colar", "FRICTION": "fricção", "LIFTER": "levantador", "CENTER": "central",
    "BELLIVILLE": "prato", "QUICK": "rápido", "ELEMENT": "elemento", "EXHAUST": "escape", "SILENCER": "silencioso", "LOWER": "inferior",
    "OXYGEN": "oxigênio", "ONE": "uma", "WAY": "via", "TOOTHED": "dentada", "FOR": "para", "STUD": "prisioneiro", "HORN": "buzina", "CONE": "cone",
    "GREASE": "graxa", "CUP": "copo", "ANTIABRASIVE": "antiabrasivo", "INTERLOCK": "intertravamento", "BOTTOM": "inferior", "COAT": "", "PRECOAT": "pré-revestido",
    "OD": "diâmetro externo", "ID": "diâmetro interno", "CLEVIS": "garfo de pino", "COTTER": "contrapino", "STEEL": "aço", "MAGNET": "ímã",
    "MATT": "fosco", "SLATE": "ardósia", "MAST": "mestre", "ORDINARY": "comum", "COATED": "revestido", "MINOR": "menor", "FLUID": "fluido",
    "RESERVOIR": "reservatório", "PEDAL": "pedal", "BANJO": "banjo", "COPPER": "cobre", "MODO": "modo", "MANEJO": "condução", "ADJ": "ajuste",
    "PIVOT": "pivô", "UNDER": "inferior", "SELF": "auto", "HOLDING": "retenção", "STEPPED": "escalonado", "DUAL": "duplo", "SIZE": "tamanho",
    "CHARGER": "carregador", "HUGGER": "protetor", "WINDSHIELD": "bolha", "IN": "em", "EXTENSION": "extensão", "NO": "nº", "RR": "traseiro",
    "WIRING": "elétrico", "BLADE": "lâmina", "TYPE": "tipo", "MINI": "mini", "TRANSIL": "diodo supressor", "TERMINATION": "terminal", "MOTOR": "motor",
    "STARTER": "partida", "DIODE": "diodo", "LED": "LED", "FLASHER": "pisca", "CAPACITOR": "capacitor", "COUPLER": "acoplador", "BUTTON": "botão",
    "VRLA": "VRLA", "DRY": "seca", "ACID": "ácido", "BOTTLE": "frasco", "TOOLKIT": "kit de ferramentas", "TOOL": "ferramenta", "LOGO": "logotipo",
    "SPEEDOMETER": "velocímetro", "TO": "para", "BS": "BS", "ST": "reto", "L": "L", "SPRNT": "pinhão", "VERT": "vertical", "CH": "canal", "XBRIGHT": "brilhante",
    "FIFTH": "quinta", "RD": "vermelho", "TC": "tampa do tanque", "DEC": "adesivo", "SLEEVE": "luva", "SUPPORT": "suporte", "BAR": "barra", "LIGHT": "luz",
    "CLEAR": "transparente", "COVERSEAT": "tampa do banco", "COMPCHANGEGEAR": "completo troca de marcha", "ASSLYLEVER": "conjunto alavanca",
    "HOLDERLH": "suporte esq.", "HOLDERRH": "suporte dir.", "GAS": "gás", "CHARCOAL": "carvão ativado", "CANISTER": "cânister", "VENT": "respiro",
}

PALAVRAS.update({
    "ADJUSTER": "regulador", "AFT": "traseiro", "AIR": "ar", "BEADING": "frisado", "BELLY": "quilha", "BIELA": "biela", "BLEEDER": "sangrador",
    "BODY": "corpo", "BOOT": "coifa", "BRKT": "suporte", "BUTN": "botão", "CABLES": "cabos", "CALIPER": "pinça", "CENTRAL": "central",
    "CIRCLIP": "trava elástica", "COATING": "revestimento", "COLLER": "espaçador", "COLLET": "pinça de fixação", "COLOR": "cor", "COMPLETE": "completo",
    "COMPRESSION": "compressão", "CONROD": "biela", "COOLANT": "líquido de arrefecimento", "CORE": "núcleo", "COUNTER": "contra", "COUPLING": "acoplamento",
    "CRANK": "virabrequim", "CVR": "tampa", "DASHBOARD": "painel", "DIAPHRAGM": "diafragma", "DISC": "disco", "DOMED": "abaulado", "DOUBLE": "duplo",
    "DOWEL": "pino-guia", "DRUM": "tambor", "EURO": "Euro", "EXTRUDED": "extrudado", "FILLING": "enchimento", "FINAL": "final", "FINDER": "localizador",
    "FOURTH": "quarta", "FUEL": "combustível", "GRILL": "grade", "GRUB": "sem cabeça", "HANDLEBAR": "guidão", "HEXAGONAL": "sextavado", "HOLLOW": "oco",
    "IGNITION": "ignição", "INPUT": "entrada", "LEVEL": "nível", "LEVR": "alavanca", "LIP": "lábio", "LUG": "terminal", "MAJOR": "maior",
    "MIDDLE": "meio", "MIRROR": "retrovisor", "MUSHROOM": "cogumelo", "NEEDLE": "agulha", "NYLON": "nylon", "PARALLEL": "paralelo", "PIGTAIL": "rabicho",
    "POSITION": "posição", "POWDER": "pó", "PRECOATED": "pré-revestido", "PRIMARY": "primária", "PUSH": "pressão", "RADIATOR": "radiador",
    "REGULATOR": "regulador", "RESEVOIR": "reservatório", "RESTING": "apoio", "RETAINER": "retentor", "ROCKER": "balancim", "ROLLER": "rolete",
    "ROUND": "redonda", "SCREEN": "tela", "SET": "jogo", "SHOCKABSORBER": "amortecedor", "SIDECOVER": "tampa lateral", "SLIDER": "deslizante",
    "SOKET": "soquete", "SOLID": "maciço", "SPEEDO": "velocímetro", "SPIGOT": "bico", "STATE": "estado", "STEPPER": "motor de passo", "SWING": "balança",
    "TAIL": "traseira", "TEMPERATURE": "temperatura", "TENSION": "tensão", "TENSIONER": "tensor", "TRIPLE": "triplo", "TUBELESS": "sem câmara",
    "TYRE": "pneu", "UPP": "superior", "UPPER": "superior", "WAVE": "ondulada", "WEIGHT": "peso", "WELL": "poço", "WET": "úmido", "WIND": "vento",
    "WIRE": "fio", "REPAIRE": "reparo", "CENTER": "central", "PULSAR": "Pulsar",
})


def traduzir(desc: str) -> str:
    t = desc.upper()
    # expressões
    for en, pt in FRASES:
        t = re.sub(rf"\b{en}\b", f"\x00{pt}\x00", t)
    saida = []
    for parte in re.split(r"(\x00[^\x00]*\x00)", t):
        if parte.startswith("\x00"):
            saida.append(parte.strip("\x00")); continue
        def troca(m):
            w = m.group(0)
            return PALAVRAS.get(w, w)
        saida.append(re.sub(r"[A-Z]{2,}", troca, parte))
    txt = re.sub(r"\s+", " ", "".join(saida)).strip(" -")
    # minúsculas nas palavras já traduzidas; mantém o que ficou em maiúscula (códigos, cotas, siglas)
    txt = txt[:1].upper() + txt[1:]
    return txt
