#[[# BasicContainer Component

The BasicContainer component is an enhanced version of the AEM Core Container component that uses the delegation pattern to extend functionality while maintaining all core container features.

## Features

- **Extra Title**: Optional title displayed above container content
- **Description**: Optional description text below the title
- **Custom CSS Class**: Ability to add custom CSS classes for styling variations
- **Full Container Functionality**: All responsive grid, layout, and child component management from Core Container
- **SPA Editor Compatible**: Works seamlessly with AEM SPA Editor

## Architecture

### Sling Model
- **Location**: `core/src/main/java/com/]]#${appId}#[[/core/models/BasicContainerModel.java`
- **Pattern**: Delegation to `core/wcm/components/container/v1/container`
- **Custom Fields**: `extraTitle`, `description`, `cssClass`

### React Component
- **Location**: `ui.frontend/src/components/BasicContainer/BasicContainer.js`
- **Extends**: AEM SDK Container class
- **Mapping**: `]]#${appId}#[[/components/basiccontainer`

### AEM Component
- **Location**: `/apps/]]#${appId}#[[/components/basiccontainer`
- **Super Type**: `core/wcm/components/container/v1/container`
- **Container**: `cq:isContainer=true`

## Usage

1. **In AEM Author**: Drag the "Basic Container" component from the component browser
2. **Configure**: Add extra title, description, and CSS class through the component dialog
3. **Add Content**: Drag child components into the container
4. **Style**: Use responsive grid features and custom CSS classes

## JSON Model Example

```json
{
  "extraTitle": "My Container Title",
  "description": "This is a description of the container content",
  "cssClass": "custom-styling",
  ":type": "]]#${appId}#[[/components/basiccontainer",
  ":items": {
    "text_123": {
      "text": "Child component content...",
      ":type": "]]#${appId}#[[/components/text"
    }
  },
  ":itemsOrder": ["text_123"]
}
```

## Development Notes

- The component uses the delegation pattern as described in `container-development-guide.md`
- All core container functionality is preserved through delegation
- Custom fields are automatically exported to JSON for SPA consumption
- Component registration is handled in `import-components.js`

## Related Documentation

- See `container-development-guide.md` for comprehensive development instructions
- AEM Core Components: https://experienceleague.adobe.com/docs/experience-manager-core-components/
- SPA Editor: https://experienceleague.adobe.com/docs/experience-manager-65/developing/headless/spas/
]]#