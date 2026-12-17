package ${package}.core.models;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

import javax.annotation.PostConstruct;

import org.apache.commons.lang3.StringUtils;
import org.apache.sling.api.SlingHttpServletRequest;
import org.apache.sling.api.resource.Resource;
import org.apache.sling.api.resource.ValueMap;
import org.apache.sling.models.annotations.DefaultInjectionStrategy;
import org.apache.sling.models.annotations.Exporter;
import org.apache.sling.models.annotations.Model;
import org.apache.sling.models.annotations.injectorspecific.SlingObject;
import org.apache.sling.models.annotations.injectorspecific.ValueMapValue;

import com.adobe.cq.export.json.ComponentExporter;
import com.adobe.cq.export.json.ExporterConstants;

/**
 * Leaf component with one field of each dialog type. Each getter is typed,
 * so model.json carries a string, a real boolean, an array of strings and
 * an array of objects.
 */
@Model(
    adaptables = SlingHttpServletRequest.class,
    adapters = {ProfileCardModel.class, ComponentExporter.class},
    resourceType = ProfileCardModel.RESOURCE_TYPE,
    defaultInjectionStrategy = DefaultInjectionStrategy.OPTIONAL
)
@Exporter(name = ExporterConstants.SLING_MODEL_EXPORTER_NAME,
          extensions = ExporterConstants.SLING_MODEL_EXTENSION)
public class ProfileCardModel implements ComponentExporter {

    static final String RESOURCE_TYPE = "${appId}/components/profilecard";

    @SlingObject
    private Resource resource;

    /** textfield ./name */
    @ValueMapValue
    private String name;

    /** checkbox ./featured. A primitive boolean also converts a stored "true" string. */
    @ValueMapValue
    private boolean featured;

    /** multifield of textfields ./tags (String[] in JCR) */
    @ValueMapValue
    private String[] tags;

    private List<String> tagList = Collections.emptyList();

    private List<Fact> factList = Collections.emptyList();

    @PostConstruct
    protected void init() {
        if (tags != null) {
            tagList = Arrays.stream(tags)
                .filter(StringUtils::isNotBlank)
                .collect(Collectors.toUnmodifiableList());
        }
        // Composite multifield: one child node per item under ./facts, in node order.
        // The node names (item0, item1, ...) are positions, not ids: a dialog save deletes
        // ./facts and writes the items again as item0..N in the new order. So they aren't exported.
        Resource factsRoot = resource != null ? resource.getChild("facts") : null;
        if (factsRoot != null) {
            List<Fact> facts = new ArrayList<>();
            for (Resource item : factsRoot.getChildren()) {
                ValueMap vm = item.getValueMap();
                String label = vm.get("label", String.class);
                String value = vm.get("value", String.class);
                if (StringUtils.isNotBlank(label) || StringUtils.isNotBlank(value)) {
                    facts.add(new Fact(label, value));
                }
            }
            factList = Collections.unmodifiableList(facts);
        }
    }

    public String getName() {
        return name;
    }

    public boolean isFeatured() {
        return featured;
    }

    public List<String> getTags() {
        return tagList;
    }

    public List<Fact> getFacts() {
        return factList;
    }

    @Override
    public String getExportedType() {
        return resource != null ? resource.getResourceType() : RESOURCE_TYPE;
    }

    /**
     * One composite multifield item: its fields only. There's no id, because the item's node
     * name changes when authors reorder in the dialog. React keys facts by their content.
     */
    public static final class Fact {
        private final String label;
        private final String value;

        Fact(String label, String value) {
            this.label = label;
            this.value = value;
        }

        public String getLabel() {
            return label;
        }

        public String getValue() {
            return value;
        }

        @Override
        public boolean equals(Object o) {
            if (this == o) {
                return true;
            }
            if (!(o instanceof Fact)) {
                return false;
            }
            Fact other = (Fact) o;
            return Objects.equals(label, other.label) && Objects.equals(value, other.value);
        }

        @Override
        public int hashCode() {
            return Objects.hash(label, value);
        }
    }
}
