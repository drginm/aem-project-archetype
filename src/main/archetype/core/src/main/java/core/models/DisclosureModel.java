package ${package}.core.models;

import org.apache.sling.api.SlingHttpServletRequest;
import org.apache.sling.api.resource.Resource;
import org.apache.sling.models.annotations.DefaultInjectionStrategy;
import org.apache.sling.models.annotations.Exporter;
import org.apache.sling.models.annotations.Model;
import org.apache.sling.models.annotations.injectorspecific.SlingObject;
import org.apache.sling.models.annotations.injectorspecific.ValueMapValue;

import com.adobe.cq.export.json.ComponentExporter;
import com.adobe.cq.export.json.ExporterConstants;

/**
 * Exports the two authored values of the Disclosure. Open/closed is the
 * visitor's click, so it lives in React state and is not exported.
 */
@Model(
    adaptables = SlingHttpServletRequest.class,
    adapters = {DisclosureModel.class, ComponentExporter.class},
    resourceType = DisclosureModel.RESOURCE_TYPE,
    defaultInjectionStrategy = DefaultInjectionStrategy.OPTIONAL
)
@Exporter(name = ExporterConstants.SLING_MODEL_EXPORTER_NAME,
          extensions = ExporterConstants.SLING_MODEL_EXTENSION)
public class DisclosureModel implements ComponentExporter {

    static final String RESOURCE_TYPE = "${appId}/components/disclosure";

    @SlingObject
    private Resource resource;

    @ValueMapValue
    private String title;

    @ValueMapValue
    private String text;

    public String getTitle() {
        return title;
    }

    public String getText() {
        return text;
    }

    @Override
    public String getExportedType() {
        return resource != null ? resource.getResourceType() : RESOURCE_TYPE;
    }
}
