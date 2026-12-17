package ${package}.core.models;

import com.adobe.cq.export.json.ComponentExporter;
import com.adobe.cq.export.json.ContainerExporter;
import com.adobe.cq.export.json.ExporterConstants;
import com.adobe.cq.wcm.core.components.models.LayoutContainer;
import org.apache.sling.api.SlingHttpServletRequest;
import org.apache.sling.api.resource.Resource;
import org.apache.sling.models.annotations.DefaultInjectionStrategy;
import org.apache.sling.models.annotations.Exporter;
import org.apache.sling.models.annotations.Model;
import org.apache.sling.models.annotations.Via;
import org.apache.sling.models.annotations.injectorspecific.Self;
import org.apache.sling.models.annotations.injectorspecific.ValueMapValue;
import org.apache.sling.models.annotations.via.ResourceSuperType;

import javax.annotation.PostConstruct;
import java.util.Map;

/**
 * BasicContainer Sling Model that extends the AEM Core Container component
 * using the delegation pattern to add custom functionality while maintaining
 * all core container features (responsive grid, layout, child components, etc.)
 */
@Model(
    adaptables = {SlingHttpServletRequest.class, Resource.class},
    adapters = {LayoutContainer.class, ComponentExporter.class, ContainerExporter.class},
    resourceType = BasicContainerModel.RESOURCE_TYPE,
    defaultInjectionStrategy = DefaultInjectionStrategy.OPTIONAL
)
@Exporter(
    name = ExporterConstants.SLING_MODEL_EXPORTER_NAME,
    extensions = ExporterConstants.SLING_MODEL_EXTENSION
)
public class BasicContainerModel implements LayoutContainer {

    protected static final String RESOURCE_TYPE = "${appId}/components/basiccontainer";

    /**
     * Delegate to the core container model to inherit all base functionality
     * This provides access to child components, layout, styling, and other core features
     */
    @Self
    @Via(type = ResourceSuperType.class)
    private LayoutContainer delegate;

    /**
     * Custom field: Extra title for the container
     * This field will be exported in the JSON model for the SPA
     */
    @ValueMapValue(name = "extraTitle")
    private String extraTitle;

    /**
     * Custom field: Container description
     * Additional field to demonstrate extensibility
     */
    @ValueMapValue(name = "description")
    private String description;

    /**
     * Custom field: CSS class modifier
     * Allows authors to add custom styling variations
     */
    @ValueMapValue(name = "cssClass")
    private String cssClass;

    @PostConstruct
    protected void init() {
        // Perform any custom initialization logic here
        // The delegate will already be initialized by Sling
    }

    /**
     * Returns the extra title for this container
     * This will be included in the JSON export for SPA consumption
     * 
     * @return the extra title or null if not set
     */
    public String getExtraTitle() {
        return extraTitle;
    }

    /**
     * Returns the description for this container
     * 
     * @return the description or null if not set
     */
    public String getDescription() {
        return description;
    }

    /**
     * Returns the custom CSS class for styling variations
     * 
     * @return the CSS class or null if not set
     */
    public String getCssClass() {
        return cssClass;
    }

    /**
     * CRITICAL: Override to return the correct resource type for this component
     * This ensures the SPA Editor identifies this as our custom component type
     * and not the core container type
     */
    @Override
    public String getExportedType() {
        return RESOURCE_TYPE;
    }

    // Delegate methods to the core container
    // This preserves all core functionality while adding our custom fields

    @Override
    public Map<String, ? extends ComponentExporter> getExportedItems() {
        return delegate != null ? delegate.getExportedItems() : null;
    }

    @Override
    public String[] getExportedItemsOrder() {
        return delegate != null ? delegate.getExportedItemsOrder() : null;
    }

    @Override
    public String getAccessibilityLabel() {
        return delegate != null ? delegate.getAccessibilityLabel() : null;
    }

    @Override
    public String getRoleAttribute() {
        return delegate != null ? delegate.getRoleAttribute() : null;
    }

    @Override
    public String getBackgroundStyle() {
        return delegate != null ? delegate.getBackgroundStyle() : null;
    }

    @Override
    public String getId() {
        return delegate != null ? delegate.getId() : null;
    }

    /**
     * Returns the layout type for this container
     * Can be overridden to enforce specific layout types
     */
    @Override
    public LayoutContainer.LayoutType getLayout() {
        return delegate != null ? delegate.getLayout() : null;
    }
}
