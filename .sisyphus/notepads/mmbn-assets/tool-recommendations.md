# MMBN Asset Creation Tools - Detailed Recommendations

## TIER 1: ESSENTIAL TOOLS

### 1. Aseprite ($20)
**Best for**: Professional sprite creation, animation, and export

**Pros**:
- Industry-standard pixel art tool
- Powerful Lua scripting API for automation
- Excellent palette management (perfect for GBA 16-color limit)
- Frame-by-frame animation with onion skin
- Batch export capabilities
- Command-line interface for automation

**Cons**:
- Paid ($20 one-time)
- Steeper learning curve than Piskel

**Setup for MMBN**:
```lua
-- Create 40x48 sprite with GBA palette
local sprite = Sprite(40, 48)
sprite:setPalette(gba_palette)
-- Add frames and export as PNG spritesheet
```

**Resources**:
- Official: https://www.aseprite.org
- API Docs: https://github.com/aseprite/api
- Script Examples: https://github.com/aseprite/Aseprite-Script-Examples

---

### 2. Piskel (Free)
**Best for**: Quick prototyping, web-based editing, team collaboration

**Pros**:
- Completely free and open-source
- Browser-based (no installation)
- Live animation preview
- Spritesheet export
- Offline desktop version available
- Collaborative editing support
- Perfect for learning

**Cons**:
- Less powerful than Aseprite
- Limited scripting capabilities
- Desktop version less frequently updated

**Setup for MMBN**:
1. Go to https://www.piskelapp.com
2. Create new sprite (40x48)
3. Draw frames
4. Export as PNG spritesheet

**Resources**:
- Official: https://www.piskelapp.com
- GitHub: https://github.com/piskelapp/piskel
- Desktop Download: https://www.piskelapp.com/download/

---

### 3. React Native Reanimated (Free)
**Best for**: Smooth sprite animation in React Native

**Pros**:
- 60 FPS guaranteed performance
- Works with Expo
- Declarative animation API
- GPU-accelerated
- Active community support

**Cons**:
- Requires React Native knowledge
- Setup can be complex

**Installation**:
```bash
npm install react-native-reanimated
```

**Basic Usage**:
```javascript
import Animated, { useSharedValue, useAnimatedStyle } from 'react-native-reanimated';

const SpriteAnimation = () => {
  const frameIndex = useSharedValue(0);
  
  const animatedStyle = useAnimatedStyle(() => ({
    backgroundPosition: `${frameIndex.value * -40}px 0px`
  }));
  
  return <Animated.Image style={animatedStyle} source={require('./megaman.png')} />;
};
```

**Resources**:
- Docs: https://docs.swmansion.com/react-native-reanimated/
- Tutorial: "Animating a sprite in Expo React Native using Skia and Reanimated"

---

## TIER 2: SUPPLEMENTARY TOOLS

### 1. Pixelfy (Free, Open-Source)
**Best for**: AI-assisted pixel art generation

**Pros**:
- Open-source (AGPL-3.0)
- Web-based interface
- AI-powered generation
- Free to use

**Cons**:
- Requires manual refinement
- AI output may need cleanup

**GitHub**: https://github.com/DavidTParks/pixelfy

**Workflow**:
1. Generate base sprite with AI
2. Refine in Aseprite/Piskel
3. Export final version

---

### 2. Pyxelate (Free, Python)
**Best for**: Batch pixelating images

**Pros**:
- Python library (easy to automate)
- MIT License
- Good for converting reference images to pixel art

**Cons**:
- Requires Python knowledge
- Output needs manual refinement

**Installation**:
```bash
pip install pyxelate
```

**Usage**:
```python
from pyxelate import Pyxelate
import numpy as np
from PIL import Image

img = Image.open('reference.png')
p = Pyxelate(height=48, width=40, n_colors=15)
img_small = p.convert(img)
img_small.save('pixelated.png')
```

**GitHub**: https://github.com/sedthh/pyxelate

---

### 3. GIMP (Free)
**Best for**: General image editing and cleanup

**Pros**:
- Free and open-source
- Powerful image manipulation
- Good for palette reduction
- Batch processing with scripts

**Cons**:
- Not optimized for pixel art
- Steeper learning curve

**Download**: https://www.gimp.org

---

## TIER 3: OPTIONAL TOOLS

### 1. Krita (Free)
**Best for**: Advanced digital painting with pixel art support

**Pros**:
- Free and open-source
- Excellent brush engine
- Good for detailed pixel art
- Animation support

**Cons**:
- Overkill for simple sprites
- Larger file size

**Download**: https://krita.org

---

### 2. Blender (Free)
**Best for**: 3D to pixel art conversion

**Pros**:
- Free and open-source
- Can render 3D models as pixel art
- Useful for complex designs

**Cons**:
- Very steep learning curve
- Overkill for most MMBN sprites

**Download**: https://www.blender.org

---

### 3. Godot (Free)
**Best for**: Testing sprites in a game engine

**Pros**:
- Free and open-source
- Can test animations in real-time
- Good for performance testing

**Cons**:
- Not a sprite creation tool
- Adds complexity

**Download**: https://godotengine.org

---

## RECOMMENDED WORKFLOW

### For Quick Prototyping
```
Piskel → PNG Export → React Native Reanimated
```

### For Professional Quality
```
Aseprite → Lua Scripts → PNG Spritesheet → JSON Animation Data → React Native Reanimated
```

### For AI-Assisted Creation
```
Pixelfy (Generate) → Aseprite (Refine) → PNG Export → React Native Reanimated
```

### For Batch Processing
```
Reference Images → Pyxelate (Pixelate) → Aseprite (Polish) → Export
```

---

## COST ANALYSIS

| Tool | Cost | Essential | Notes |
|------|------|-----------|-------|
| Aseprite | $20 | Yes | One-time payment |
| Piskel | Free | Yes | Open-source alternative |
| React Native Reanimated | Free | Yes | NPM package |
| Pixelfy | Free | No | AI-assisted generation |
| Pyxelate | Free | No | Python library |
| GIMP | Free | No | General editing |
| Krita | Free | No | Advanced painting |
| Blender | Free | No | 3D conversion |
| Godot | Free | No | Testing/prototyping |

**Minimum Budget**: $20 (Aseprite) + Free tools = $20 total
**Recommended Budget**: $20 (Aseprite) + Free tools = $20 total

---

## INSTALLATION CHECKLIST

- [ ] Install Aseprite ($20) OR use Piskel (free)
- [ ] Install Node.js and npm
- [ ] Install React Native Reanimated: `npm install react-native-reanimated`
- [ ] (Optional) Install Pyxelate: `pip install pyxelate`
- [ ] (Optional) Install GIMP for cleanup
- [ ] Download Spriters Resource reference sprites
- [ ] Create GBA color palette file

---

## PERFORMANCE TARGETS

- **Sprite Sheet Size**: < 500KB per character
- **Animation FPS**: 60 FPS minimum
- **Load Time**: < 100ms per sprite
- **Memory Usage**: < 10MB for all sprites

---

## NEXT STEPS

1. **Choose primary tool**: Aseprite (professional) or Piskel (free)
2. **Set up development environment**: Node.js + React Native
3. **Create first sprite**: MegaMan.EXE (40x48)
4. **Test animation**: React Native Reanimated
5. **Iterate and refine**: Polish visuals
6. **Document process**: Create reusable templates

