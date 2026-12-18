#!/usr/bin/env python3
"""Gera os ícones PWA (PNG) por código, só com a biblioteca padrão.

Desenho: fundo escuro arredondado com triângulo de play dourado,
sem imagens de terceiros. Corre no build da Vercel
(ver vercel.json) e pode correr localmente: python3 scripts/generate-icons.py
Os PNG gerados não são commitados (ver .gitignore).
"""
import pathlib
import struct
import zlib

RED = (10, 15, 30, 255)
WHITE = (245, 197, 66, 255)
TRANSPARENT = (0, 0, 0, 0)


def pixel(x, y, size, maskable):
    """Cor do pixel (x, y) num ícone quadrado de `size`."""
    # coordenadas normalizadas 0..1
    u, v = x / size, y / size
    if not maskable:
        # cantos arredondados (raio 0.22)
        r = 0.22
        cx = min(max(u, r), 1 - r)
        cy = min(max(v, r), 1 - r)
        if (u - cx) ** 2 + (v - cy) ** 2 > r ** 2:
            return TRANSPARENT
    # triângulo de play centrado
    pad = 0.30 if maskable else 0.26
    x0, x1 = pad, 1 - pad + 0.04
    if x0 <= u <= x1:
        frac = (u - x0) / (x1 - x0)
        half = (0.5 - pad) * (1 - frac)
        if abs(v - 0.5) <= half:
            return WHITE
    return RED


def write_png(path, size, maskable=False):
    ss = 2  # supersampling para suavizar bordas
    raw = bytearray()
    for y in range(size):
        raw.append(0)  # filtro None por linha
        for x in range(size):
            acc = [0, 0, 0, 0]
            for dy in range(ss):
                for dx in range(ss):
                    c = pixel(x + (dx + 0.5) / ss, y + (dy + 0.5) / ss, size, maskable)
                    for i in range(4):
                        acc[i] += c[i]
            raw.extend(v // (ss * ss) for v in acc)

    def chunk(tag, data):
        return (struct.pack(">I", len(data)) + tag + data
                + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF))

    png = (b"\x89PNG\r\n\x1a\n"
           + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0))
           + chunk(b"IDAT", zlib.compress(bytes(raw), 9))
           + chunk(b"IEND", b""))
    path.write_bytes(png)
    print(path, size, len(png), "bytes")


def main():
    icons = pathlib.Path(__file__).resolve().parent.parent / "icons"
    icons.mkdir(exist_ok=True)
    write_png(icons / "icon-192.png", 192)
    write_png(icons / "icon-512.png", 512)
    write_png(icons / "icon-maskable-512.png", 512, maskable=True)
    write_png(icons / "apple-touch-icon.png", 180)


if __name__ == "__main__":
    main()
