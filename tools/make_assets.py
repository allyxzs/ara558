#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif (960x540): o salão do ARA 558 —
poste listrado girando, cadeira de barbeiro de couro vinho, espelho com a
agenda do Rafa e a faixa do caixa contando até o faturamento da demo."""
import os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H = 960, 540
SERIF = "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"
SERIF_B = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
CREME = (247, 240, 221)
MARINHO = (29, 53, 87)
VERMELHO = (193, 39, 45)
VINHO = (126, 33, 40)
MADEIRA = (91, 58, 41)
TINTA = (34, 34, 59)


def fonte(tam, bold=False):
    try:
        return ImageFont.truetype(SERIF_B if bold else SERIF, tam)
    except OSError:
        return ImageFont.load_default()


def brl(v):
    return "R$ " + f"{v:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")


AGENDA = [
    ("09:00–09:45", "Carlos · Corte clássico", "R$ 60,00", "feito", (46, 107, 70)),
    ("10:00–10:40", "Pedro · Barba na navalha", "R$ 45,00", "feito", (46, 107, 70)),
    ("11:00–12:10", "João · Corte + barba", "R$ 90,00", "feito", (46, 107, 70)),
    ("14:00–14:50", "Miguel · Corte degradê", "R$ 60,00", "confirmado", (154, 107, 18)),
]


def poste(d, x, y, altura, desloc):
    """Poste de barbeiro: faixas diagonais vermelho/branco/azul em cilindro."""
    largura = 62
    vidro = Image.new("RGB", (largura, altura), (253, 250, 242))
    vd = ImageDraw.Draw(vidro)
    cores = [VERMELHO, (253, 250, 242), MARINHO, (253, 250, 242)]
    passo = 34
    for i in range(-6, altura // passo + 8):
        yy = i * passo + desloc
        vd.polygon([(0, yy), (largura, yy - 40), (largura, yy - 40 + passo), (0, yy + passo)],
                   fill=cores[i % 4])
    # brilho do vidro
    vd.rectangle([8, 0, 18, altura], fill=(255, 255, 255))
    mascara = Image.new("L", (largura, altura), 0)
    ImageDraw.Draw(mascara).rounded_rectangle([0, 0, largura - 1, altura - 1], 12, fill=255)
    return vidro, mascara, largura


def cadeira(d, cx, base_y):
    """Cadeira de barbeiro: encosto capitonê vinho, coluna cromada, base em disco."""
    # base e coluna
    d.ellipse([cx - 105, base_y - 26, cx + 105, base_y + 14], fill=(201, 204, 209), outline=(125, 131, 138), width=3)
    d.ellipse([cx - 105, base_y - 34, cx + 105, base_y + 6], fill=(228, 231, 234), outline=(125, 131, 138), width=3)
    d.rectangle([cx - 11, base_y - 118, cx + 11, base_y - 24], fill=(201, 204, 209), outline=(125, 131, 138), width=3)
    d.polygon([(cx - 58, base_y - 86), (cx + 58, base_y - 86), (cx + 42, base_y - 62), (cx - 42, base_y - 62)],
              fill=(154, 160, 166), outline=(111, 117, 123))
    d.rounded_rectangle([cx - 62, base_y - 52, cx + 62, base_y - 40], 6, fill=(95, 101, 108))
    # braços cromados
    for lado in (-1, 1):
        x = cx + lado * 96
        d.arc([min(x, cx + lado * 62), base_y - 238, max(x, cx + lado * 62), base_y - 150],
              start=90 if lado < 0 else 270, end=270 if lado < 0 else 90, fill=(140, 146, 153), width=13)
    # assento e encosto
    d.rounded_rectangle([cx - 92, base_y - 168, cx + 92, base_y - 118], 20, fill=(142, 39, 48), outline=(77, 18, 24), width=4)
    d.rounded_rectangle([cx - 92, base_y - 168, cx + 92, base_y - 150], 9, fill=(161, 58, 65))
    d.rounded_rectangle([cx - 80, base_y - 318, cx + 80, base_y - 172], 36, fill=VINHO, outline=(77, 18, 24), width=5)
    d.rounded_rectangle([cx - 62, base_y - 300, cx + 62, base_y - 190], 26, outline=(161, 58, 65), width=3)
    for bx in (-34, 0, 34):
        for by in (-272, -232):
            d.ellipse([cx + bx - 6, base_y + by - 6, cx + bx + 6, base_y + by + 6], fill=(232, 201, 160))
    d.rounded_rectangle([cx - 26, base_y - 344, cx + 26, base_y - 314], 10, fill=MADEIRA, outline=(58, 36, 21), width=3)


def cena(t):
    """t em 0..1: poste girando + caixa contando."""
    img = Image.new("RGB", (W, H), (240, 229, 198))
    d = ImageDraw.Draw(img)
    # parede de azulejos
    for x in range(0, W, 48):
        d.line([x, 0, x, H], fill=(214, 200, 164), width=2)
    for y in range(0, H, 48):
        d.line([0, y, W, y], fill=(214, 200, 164), width=2)
    # placa de madeira
    d.rounded_rectangle([24, 18, W - 24, 92], 14, fill=(67, 40, 24), outline=(46, 26, 14), width=4)
    d.text((W // 2, 44), "SALÕES & BARBEARIAS", font=fonte(34, True), fill=CREME, anchor="mm")
    d.text((W // 2, 76), "ARA 558 · agenda, comissões e pacotes · 127.0.0.1:5580",
           font=fonte(16), fill=(232, 213, 174), anchor="mm")
    # poste
    desloc = int(t * 136) % 136
    vidro, mascara, larg = poste(d, 44, 150, 300, desloc)
    img.paste(vidro, (44, 150), mascara)
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([44, 150, 44 + larg, 450], 12, outline=(111, 117, 123), width=3)
    d.ellipse([38, 126, 112, 158], fill=(220, 223, 227), outline=(111, 117, 123), width=3)
    d.rounded_rectangle([36, 450, 114, 480], 8, fill=(154, 160, 166), outline=(111, 117, 123), width=3)
    d.text((75, 500), "aberto", font=fonte(15), fill=(91, 83, 64), anchor="mm")
    # cadeira (balanço leve de giro)
    import math
    cx = 300 + int(10 * math.sin(t * math.pi * 2))
    cadeira(d, cx, 492)
    d.rounded_rectangle([cx - 122, 116, cx + 122, 150], 5, fill=(253, 250, 242), outline=MADEIRA, width=3)
    d.text((cx, 133), "Rafa · comissão 40%", font=fonte(19, True), fill=TINTA, anchor="mm")
    # espelho com a agenda
    d.rounded_rectangle([500, 116, 932, 436], 26, fill=(253, 250, 242), outline=MADEIRA, width=10)
    d.rounded_rectangle([514, 130, 918, 422], 20, outline=(201, 162, 39), width=3)
    d.text((536, 146), "Agenda de Rafa", font=fonte(27, True), fill=TINTA)
    d.text((536, 182), "2026-12-15 · 205 min de cadeira · R$ 195,00", font=fonte(16), fill=(107, 112, 92))
    y = 216
    for hora, quem, preco, selo, cor in AGENDA:
        d.text((536, y), hora, font=fonte(16, True), fill=TINTA)
        d.text((672, y), quem, font=fonte(16), fill=TINTA)
        d.rounded_rectangle([672, y + 24, 672 + 11 * len(selo) + 16, y + 46], 4, outline=cor, width=2)
        d.text((680, y + 27), selo, font=fonte(13, True), fill=cor)
        d.text((896, y + 24), preco, font=fonte(16, True), fill=TINTA, anchor="ra")
        y += 52
        if y < 420:
            for x in range(536, 900, 14):
                d.line([x, y - 4, x + 7, y - 4], fill=(184, 167, 126), width=2)
    # faixa do caixa
    d.rounded_rectangle([500, 448, 932, 516], 10, fill=(28, 28, 34), outline=(16, 16, 20), width=3)
    d.text((524, 462), f"CAIXA DO DIA · ticket {brl(83.13 * t)}", font=fonte(17, True), fill=CREME)
    d.text((524, 488), f"faturamento {brl(665 * t)} · comissões {brl(238.5 * t)}",
           font=fonte(15), fill=(232, 213, 174))
    d.text((24, 522), "Ana: escova vencendo · Pedro: vencido",
           font=fonte(14), fill=(91, 83, 64))
    return img


def main():
    os.makedirs(os.path.join(ROOT, "assets"), exist_ok=True)
    cena(1.0).save(os.path.join(ROOT, "assets", "print.png"))
    quadros = [cena(i / 15) for i in range(16)]
    quadros[0].save(os.path.join(ROOT, "assets", "demo.gif"), save_all=True,
                    append_images=quadros[1:], duration=130, loop=0)
    print("assets gerados: print.png, demo.gif (16 quadros)")


if __name__ == "__main__":
    main()
