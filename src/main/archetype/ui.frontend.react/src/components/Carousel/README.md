#[[# AEM React Carousel Component

This document describes the custom Carousel container component implemented for ]]#${appTitle}#[[ following the blueprint guidelines.

## Overview

The Carousel component is a container component that allows authors to add multiple child components and display them in a slideshow format with navigation controls, indicators, and optional autoplay functionality.

## Architecture

### Backend Components

#### 1. Sling Model (`CarouselModel.java`)
- **Location**: `core/src/main/java/com/]]#${appId}#[[/core/models/CarouselModel.java`
- **Resource Type**: `]]#${appId}#[[/components/carousel`
- **Implements**: `ComponentExporter`, `ContainerExporter`
- **Features**:
  - Exports child components as JSON
  - Provides autoplay and interval settings
  - Implements container functionality for child component management

#### 2. AEM Component Definition
- **Location**: `ui.apps/src/main/content/jcr_root/apps/]]#${appId}#[[/components/carousel/`
- **Key Files**:
  - `.content.xml`: Component metadata with `cq:isContainer=true`
  - `_cq_dialog/.content.xml`: Touch UI dialog for configuration
  - `carousel.html`: HTL template

### Frontend Components

#### 1. React Component (`Carousel.js`)
- **Location**: `ui.frontend/src/components/Carousel/Carousel.js`
- **Extends**: `Container` from `@adobe/aem-react-editable-components`
- **Features**:
  - Slide navigation (previous/next buttons)
  - Slide indicators
  - Autoplay functionality
  - Responsive design
  - Keyboard navigation support

#### 2. Styling (`Carousel.css`)
- **Location**: `ui.frontend/src/components/Carousel/Carousel.css`
- **Features**:
  - Modern responsive design
  - Smooth transitions
  - Mobile-optimized controls
  - AEM Editor placeholder styles

## Configuration Options

### Dialog Properties

Authors can configure the following properties in the component dialog:

1. **Autoplay** (Boolean)
   - Enables/disables automatic slide transitions
   - Default: `false`
   - Property: `autoplay`

2. **Autoplay Interval** (Number)
   - Time in milliseconds between automatic transitions
   - Default: `5000` (5 seconds)
   - Range: 1000-30000ms
   - Property: `interval`

3. **ID** (String)
   - HTML ID attribute for the carousel
   - Property: `id`

### JSON Model Properties

When exported as JSON, the model includes:

```json
{
  ":type": "]]#${appId}#[[/components/carousel",
  "autoplay": "true",
  "interval": "5000",
  "id": "carousel-123",
  ":items": {
    "item1": { ... },
    ":itemsOrder": ["item1", "item2", "item3"]
  }
}
```

## Features

### Navigation Controls
- **Previous/Next Buttons**: Allow manual navigation between slides
- **Indicators**: Clickable dots showing current slide and total count
- **Keyboard Support**: Arrow keys for navigation (when focused)

### Autoplay
- **Configurable**: Can be enabled/disabled via dialog
- **Pause on Hover**: Automatically pauses when user hovers over carousel
- **Resume on Leave**: Resumes when mouse leaves carousel area
- **Manual Override**: Clicking navigation controls temporarily pauses autoplay

### Responsive Design
- **Mobile Optimized**: Smaller controls and touch-friendly interface
- **Fluid Layout**: Adapts to container width
- **Flexible Height**: Configurable via CSS (default: 400px)

### AEM Editor Integration
- **Drag and Drop**: Authors can drag any allowed components into the carousel
- **Live Preview**: Changes are immediately visible in the editor
- **Empty State**: Shows helpful placeholder when no items are added

## Usage in AEM

### For Authors

1. **Adding the Component**:
   - Drag the "Carousel" component from the component browser
   - Drop it onto the page where desired

2. **Configuring Settings**:
   - Double-click the carousel to open the configuration dialog
   - Set autoplay and interval as needed
   - Optionally add a custom ID

3. **Adding Content**:
   - Drag allowed components (Text, Image, etc.) into the carousel container
   - Each dropped component becomes a slide
   - Reorder slides by dragging within the container

4. **Preview**:
   - Use the navigation controls to preview slides
   - Test autoplay functionality
   - Verify responsive behavior

### For Developers

#### Allowed Components
Configure which components can be dropped into the carousel by updating the template policy:

```xml
<carousel jcr:primaryType="nt:unstructured">
    <policy jcr:primaryType="nt:unstructured">
        <components jcr:primaryType="nt:unstructured">
            <allow jcr:primaryType="nt:unstructured">
                <component jcr:primaryType="nt:unstructured"
                          value="]]#${appId}#[[/components/text"/>
                <component jcr:primaryType="nt:unstructured"
                          value="]]#${appId}#[[/components/image"/>
                <!-- Add other allowed components -->
            </allow>
        </components>
    </policy>
</carousel>
```

#### Custom Styling
Override the default styles by targeting the CSS classes:

```css
.cmp-carousel {
  /* Custom carousel styles */
}

.carousel-inner {
  /* Custom slide container styles */
}

.carousel-slide {
  /* Custom slide styles */
}
```

#### Advanced Configuration
For advanced customization, extend the CarouselModel:

```java
@Model(
    adaptables = Resource.class,
    adapters = { ComponentExporter.class, ContainerExporter.class },
    resourceType = "]]#${appId}#[[/components/custom-carousel"
)
public class CustomCarouselModel extends CarouselModel {
    // Additional functionality
}
```

## Testing

### Unit Tests
- **React Component**: `ui.frontend/src/components/Carousel/Carousel.test.js`
- **Sling Model**: `core/src/test/java/com/]]#${appId}#[[/core/models/CarouselModelTest.java`

### Running Tests
```bash
# Frontend tests
cd ui.frontend
npm test

# Backend tests
mvn test
```

## Deployment

### Build and Deploy
```bash
# Full build with tests
mvn clean install -PautoInstallSinglePackage

# Build without tests
mvn clean install -PautoInstallSinglePackage -Dmaven.test.skip=true
```

### Verification
1. Check that the component appears in the component browser
2. Verify drag-and-drop functionality works
3. Test autoplay and navigation controls
4. Confirm responsive behavior on different screen sizes

## Troubleshooting

### Common Issues

1. **Component Not Appearing**:
   - Verify the Sling Model is deployed correctly
   - Check component registration in `import-components.js`
   - Ensure component group allows the carousel

2. **Autoplay Not Working**:
   - Check browser console for JavaScript errors
   - Verify interval value is within valid range (1000-30000ms)
   - Ensure multiple slides are present

3. **Slides Not Rendering**:
   - Check that child components are properly exported by their models
   - Verify React component mapping is correct
   - Ensure child components implement ComponentExporter

### Development Tips

1. **Local Development**:
   - Use `npm start` in ui.frontend for hot reloading
   - Proxy to AEM instance on localhost:4502
   - Test in both author and publish modes

2. **Debugging**:
   - Use browser dev tools to inspect component state
   - Check AEM logs for Sling Model errors
   - Verify JSON model output at `*.model.json`

## Browser Support

- Modern browsers (Chrome, Firefox, Safari, Edge)
- Internet Explorer 11+ (with polyfills)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Performance Considerations

- Lazy loading of non-visible slides (future enhancement)
- Optimized CSS transitions for smooth animations
- Minimal JavaScript footprint
- Efficient re-rendering using React best practices

## Security

- Sanitized HTML output through AEM's built-in XSS protection
- No inline JavaScript execution
- Safe property injection via Sling Models

---

For additional questions or support, please contact the development team or refer to the AEM SPA Editor documentation.
]]#