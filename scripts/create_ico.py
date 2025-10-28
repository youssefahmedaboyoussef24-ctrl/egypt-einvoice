import sys
from PIL import Image
import os

def create_ico(png_files, ico_output):
    images = []
    for png_file in png_files:
        if os.path.exists(png_file):
            img = Image.open(png_file)
            images.append(img)
    
    # Get the largest image and resize if needed
    if images:
        largest_image = max(images, key=lambda x: x.size[0])
        if largest_image.size[0] < 256 or largest_image.size[1] < 256:
            largest_image = largest_image.resize((256, 256), Image.LANCZOS)
        
        # Save with all required sizes
        largest_image.save(ico_output, format='ICO', sizes=[(16,16), (32,32), (48,48), (64,64), (128,128), (256,256)])
        print(f"Successfully created {ico_output}")
    else:
        print("No valid input images found")

if __name__ == "__main__":
    base_dir = os.path.join("build", "icons", "win")
    png_files = [
        os.path.join(base_dir, f"icon-{size}.png")
        for size in [16, 32, 48, 64, 128, 256]
    ]
    ico_output = os.path.join("build", "icons", "icon.ico")
    create_ico(png_files, ico_output)