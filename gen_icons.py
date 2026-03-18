"""Generate Pocket CRM launcher icons for all Android densities."""
import math
from PIL import Image, ImageDraw

BASE = r'C:\sidedevelopment\projects\pocket-crm\android\app\src\main\res'

# Standard icon sizes per density
ICON_SIZES = {
    'mipmap-mdpi':    48,
    'mipmap-hdpi':    72,
    'mipmap-xhdpi':   96,
    'mipmap-xxhdpi':  144,
    'mipmap-xxxhdpi': 192,
}

# Adaptive foreground sizes (108dp * density scale)
FOREGROUND_SIZES = {
    'mipmap-mdpi':    108,
    'mipmap-hdpi':    162,
    'mipmap-xhdpi':   216,
    'mipmap-xxhdpi':  324,
    'mipmap-xxxhdpi': 432,
}


def draw_logo(canvas: Image.Image, draw: ImageDraw.ImageDraw, cx: float, cy: float, r: float):
    """Draw the Pocket CRM logo centered at (cx,cy) within radius r."""
    # Triangle of outer contact nodes (top, bottom-left, bottom-right)
    angles = [-90, 30, 150]
    outer_dist = r * 0.72
    outer_r = r * 0.18
    node_positions = []

    for angle in angles:
        rad = math.radians(angle)
        nx = cx + outer_dist * math.cos(rad)
        ny = cy + outer_dist * math.sin(rad)
        node_positions.append((nx, ny))

    # Outer ring lines (subtle)
    for i in range(len(node_positions)):
        n1 = node_positions[i]
        n2 = node_positions[(i + 1) % len(node_positions)]
        draw.line([n1, n2], fill=(255, 255, 255, 45), width=max(1, int(r * 0.04)))

    # Hub radius
    hub_r = r * 0.41

    # Spokes from hub edge to outer nodes
    for (nx, ny), angle in zip(node_positions, angles):
        rad = math.radians(angle)
        lx = cx + (hub_r + r * 0.03) * math.cos(rad)
        ly = cy + (hub_r + r * 0.03) * math.sin(rad)
        draw.line([lx, ly, nx, ny], fill=(255, 255, 255, 130), width=max(1, int(r * 0.05)))

    # Outer contact nodes
    for nx, ny in node_positions:
        draw.ellipse(
            [nx - outer_r, ny - outer_r, nx + outer_r, ny + outer_r],
            fill=(255, 255, 255, 220)
        )

    # Hub glow ring
    glow_r = hub_r + r * 0.07
    draw.ellipse(
        [cx - glow_r, cy - glow_r, cx + glow_r, cy + glow_r],
        fill=(255, 255, 255, 28)
    )

    # Hub white circle
    draw.ellipse(
        [cx - hub_r, cy - hub_r, cx + hub_r, cy + hub_r],
        fill=(255, 255, 255, 245)
    )

    # Person head (indigo)
    head_r = r * 0.15
    head_cy = cy - r * 0.1
    draw.ellipse(
        [cx - head_r, head_cy - head_r, cx + head_r, head_cy + head_r],
        fill=(55, 48, 163, 255)
    )

    # Person shoulders arc (indigo)
    arc_r = r * 0.28
    arc_top = head_cy + head_r - r * 0.04
    draw.arc(
        [cx - arc_r, arc_top - arc_r, cx + arc_r, arc_top + arc_r],
        start=205, end=335,
        fill=(55, 48, 163, 255),
        width=max(2, int(r * 0.08))
    )


def gradient_rect(size: int) -> Image.Image:
    """Create an indigo→violet diagonal gradient image."""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    for y in range(size):
        t = y / (size - 1)
        r = int(55 + (109 - 55) * t)   # #3730a3 → #6d28d9
        g = int(48 + (40 - 48) * t)
        b = int(163 + (217 - 163) * t)
        draw.line([(0, y), (size - 1, y)], fill=(r, g, b, 255))
    return img


def make_standard(size: int) -> Image.Image:
    """Full square icon with rounded corners."""
    img = gradient_rect(size)

    # Shine overlay
    shine_draw = ImageDraw.Draw(img)
    for y in range(size // 3):
        alpha = int(20 * (1 - y / (size / 3)))
        shine_draw.line([(0, y), (size - 1, y)], fill=(255, 255, 255, alpha))

    # Draw logo
    draw_logo(img, shine_draw, size / 2, size / 2, size * 0.45)

    # Rounded rectangle mask
    mask = Image.new('L', (size, size), 0)
    ImageDraw.Draw(mask).rounded_rectangle(
        [0, 0, size - 1, size - 1],
        radius=int(size * 0.22),
        fill=255
    )
    img.putalpha(mask)
    return img


def make_round(size: int) -> Image.Image:
    """Circular icon."""
    img = gradient_rect(size)

    shine_draw = ImageDraw.Draw(img)
    for y in range(size // 3):
        alpha = int(20 * (1 - y / (size / 3)))
        shine_draw.line([(0, y), (size - 1, y)], fill=(255, 255, 255, alpha))

    draw_logo(img, shine_draw, size / 2, size / 2, size * 0.45)

    mask = Image.new('L', (size, size), 0)
    ImageDraw.Draw(mask).ellipse([0, 0, size - 1, size - 1], fill=255)
    img.putalpha(mask)
    return img


def make_foreground(size: int) -> Image.Image:
    """Adaptive icon foreground: full logo baked in, centered in safe zone."""
    # Safe zone: inner 72/108 = 66.7% of the image
    safe_margin = size * 0.17
    safe_size = size - 2 * safe_margin
    cx = size / 2
    cy = size / 2

    # Draw full gradient + logo in safe zone
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))

    # Gradient circle in safe zone
    safe_r = safe_size / 2
    grad = gradient_rect(size)
    shine_draw = ImageDraw.Draw(grad)
    for y in range(int(size / 3)):
        alpha = int(20 * (1 - y / (size / 3)))
        shine_draw.line([(0, y), (size - 1, y)], fill=(255, 255, 255, alpha))

    draw_logo(grad, shine_draw, cx, cy, safe_r * 0.9)

    # Apply circular mask within safe zone
    mask = Image.new('L', (size, size), 0)
    m = safe_margin
    ImageDraw.Draw(mask).rounded_rectangle(
        [m, m, size - m - 1, size - m - 1],
        radius=int(safe_r * 0.5),
        fill=255
    )
    grad.putalpha(mask)
    img = Image.alpha_composite(img, grad)
    return img


# Generate all icons
for density, size in ICON_SIZES.items():
    folder = f'{BASE}\\{density}'
    fg_size = FOREGROUND_SIZES[density]

    make_standard(size).save(f'{folder}\\ic_launcher.png')
    make_round(size).save(f'{folder}\\ic_launcher_round.png')
    make_foreground(fg_size).save(f'{folder}\\ic_launcher_foreground.png')

    print(f'{density}: standard={size}px  round={size}px  foreground={fg_size}px')

print('\nAll icons generated successfully!')
