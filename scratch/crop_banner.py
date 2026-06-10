import os
from PIL import Image

def crop_banner():
    src_path = r"C:\Users\user\.gemini\antigravity-ide\brain\e3e05f55-de84-4997-822c-df916b226fdc\lucky_bag_broadcast_banner_1781079945830.png"
    dest_path = r"g:\Lup-main\admin\backend\storage\lucky_bag_banner.png"

    if not os.path.exists(src_path):
        print(f"Source file not found: {src_path}")
        return

    print("Opening image...")
    img = Image.open(src_path)
    width, height = img.size
    print(f"Original image size: {width}x{height}")

    # The image is 1024x1024. Let's find the banner height by scanning a column.
    # The banner has a bright orange border. Let's scan down the middle column (x = width // 2)
    # and find where the red color turns into the bright orange border.
    middle_x = width // 2
    pixels = img.load()

    # Let's check pixel colors to detect the banner boundaries.
    # The background is dark/deep red. The banner has a bright orange border.
    # Let's find the first row from top that has high brightness (R > 180, G > 100).
    top_y = None
    bottom_y = None

    for y in range(height):
        r, g, b = pixels[middle_x, y][:3]
        # Bounding border of banner: usually orange/yellow/bright red
        if top_y is None and r > 180 and g > 80:
            top_y = y
        if top_y is not None and bottom_y is None:
            # Let's find the bottom border. When we scan further down, it goes inside the banner (still bright or complex),
            # and eventually leaves the banner into the dark background.
            # Let's scan from bottom up to find the bottom boundary.
            pass

    for y in range(height - 1, -1, -1):
        r, g, b = pixels[middle_x, y][:3]
        if bottom_y is None and r > 180 and g > 80:
            bottom_y = y

    print(f"Detected top_y: {top_y}, bottom_y: {bottom_y}")

    # Fallback to hardcoded coordinates if detection fails or is off
    if top_y is None or bottom_y is None or (bottom_y - top_y) < 100:
        # Looking at typical generation, the banner is centered.
        # For a 1024x1024 image, a 4:1 banner would be around 1024x256,
        # centered vertically, so top_y should be around (1024-256)/2 = 384, bottom_y = 640.
        # Let's check pixels at x=50, y from 300 to 700 to find the horizontal boundaries.
        print("Detection failed, using fallback centering...")
        top_y = 340
        bottom_y = 675

    # Crop coordinates: (left, top, right, bottom)
    # The banner spans full width, but let's check if there's any horizontal padding.
    # Let's scan row y = top_y + 10 from left to right to find the left/right borders.
    left_x = 0
    right_x = width

    for x in range(width):
        r, g, b = pixels[x, top_y + 50][:3]
        if r > 180 and g > 80:
            left_x = x
            break

    for x in range(width - 1, -1, -1):
        r, g, b = pixels[x, top_y + 50][:3]
        if r > 180 and g > 80:
            right_x = x
            break

    # If horizontal detection is too tight, fallback to full width or slightly padded
    if left_x > 100 or right_x < width - 100:
        left_x = 35
        right_x = 989

    print(f"Cropping with box: left={left_x}, top={top_y}, right={right_x}, bottom={bottom_y}")
    cropped_img = img.crop((left_x, top_y, right_x, bottom_y))

    # Resize to a clean size, e.g. 960x320 or similar if needed, or keep original crop aspect
    cropped_img.save(dest_path)
    print(f"Successfully saved cropped banner to {dest_path}")

if __name__ == "__main__":
    crop_banner()
