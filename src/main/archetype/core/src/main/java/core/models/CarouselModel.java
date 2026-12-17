/*~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
 ~ Copyright 2020 Adobe Systems Incorporated
 ~
 ~ Licensed under the Apache License, Version 2.0 (the "License");
 ~ you may not use this file except in compliance with the License.
 ~ You may obtain a copy of the License at
 ~
 ~     http://www.apache.org/licenses/LICENSE-2.0
 ~
 ~ Unless required by applicable law or agreed to in writing, software
 ~ distributed under the License is distributed on an "AS IS" BASIS,
 ~ WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 ~ See the License for the specific language governing permissions and
 ~ limitations under the License.
 ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~*/

package ${package}.core.models;

import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.stream.Collectors;
import java.util.stream.StreamSupport;

import javax.annotation.PostConstruct;

import org.apache.sling.api.SlingHttpServletRequest;
import org.apache.sling.api.resource.Resource;
import org.apache.sling.api.resource.ValueMap;
import org.apache.sling.models.annotations.DefaultInjectionStrategy;
import org.apache.sling.models.annotations.Exporter;
import org.apache.sling.models.annotations.Model;
import org.apache.sling.models.annotations.injectorspecific.InjectionStrategy;
import org.apache.sling.models.annotations.injectorspecific.OSGiService;
import org.apache.sling.models.annotations.injectorspecific.ScriptVariable;
import org.apache.sling.models.annotations.injectorspecific.Self;
import org.apache.sling.models.annotations.injectorspecific.SlingObject;
import org.apache.sling.models.annotations.injectorspecific.ValueMapValue;
import org.apache.sling.models.factory.ModelFactory;

import com.adobe.cq.export.json.ComponentExporter;
import com.adobe.cq.export.json.ContainerExporter;
import com.adobe.cq.export.json.ExporterConstants;
import com.adobe.cq.export.json.SlingModelFilter;
import com.adobe.cq.wcm.core.components.models.ListItem;
import com.day.cq.wcm.api.components.ComponentManager;
import com.day.cq.wcm.api.designer.Style;

@Model(
    adaptables = SlingHttpServletRequest.class,
    adapters = {ComponentExporter.class, ContainerExporter.class},
    resourceType = "${appId}/components/carousel",
    defaultInjectionStrategy = DefaultInjectionStrategy.OPTIONAL
)
@Exporter(name = ExporterConstants.SLING_MODEL_EXPORTER_NAME,
          extensions = ExporterConstants.SLING_MODEL_EXTENSION)
public class CarouselModel implements ContainerExporter {

    /**
     * The default slide transition delay in milliseconds.
     */
    protected static final Long DEFAULT_DELAY = 5000L;

    /**
     * The current resource.
     */
    @SlingObject
    private Resource resource;

    /**
     * The current request.
     */
    @Self
    private SlingHttpServletRequest request;

    /**
     * The current resource properties.
     */
    @ScriptVariable
    protected ValueMap properties;

    /**
     * The current style for this component.
     */
    @ScriptVariable(injectionStrategy = InjectionStrategy.OPTIONAL)
    protected Style currentStyle;

    /**
     * The sling model filter service.
     */
    @OSGiService
    protected SlingModelFilter slingModelFilter;

    /**
     * The model factory.
     */
    @OSGiService
    protected ModelFactory modelFactory;

    /**
     * Flag indicating if autoplay is enabled.
     */
    @ValueMapValue(injectionStrategy = InjectionStrategy.OPTIONAL)
    protected Boolean autoplay;

    /**
     * Time in milliseconds between slide transitions.
     */
    @ValueMapValue(injectionStrategy = InjectionStrategy.OPTIONAL)
    protected Long interval;

    /**
     * The accessibility label.
     */
    @ValueMapValue(injectionStrategy = InjectionStrategy.OPTIONAL)
    protected String accessibilityLabel;

    /**
     * Flag indicating if autoplay is enabled.
     */
    protected boolean autoplayEnabled;

    /**
     * Time in milliseconds between slide transitions.
     */
    protected Long delay;

    /**
     * The list of child items.
     */
    private List<ListItem> items;

    /**
     * The name of the child resources in the order they are to be exported.
     */
    private String[] exportedItemsOrder;

    /**
     * Initialize the model.
     */
    @PostConstruct
    protected void initModel() {
        Optional<Style> optionalStyle = Optional.ofNullable(currentStyle);

        // get the autoplay value from the resource, or the style if not set, or default false if neither set
        autoplayEnabled = Optional.ofNullable(properties.get("autoplay", Boolean.class))
                .orElseGet(() -> optionalStyle.map(style -> style.get("autoplay", Boolean.class))
                        .orElse(false));

        // get the autoplay delay from the resource, or the style if not set, or default value if neither set
        delay = Optional.ofNullable(properties.get("interval", Long.class))
                .orElseGet(() -> optionalStyle.map(style -> style.get("interval", Long.class))
                        .orElse(DEFAULT_DELAY));
    }

    public boolean getAutoplay() {
        return autoplayEnabled;
    }

    public Long getDelay() {
        return delay;
    }

    public Long getInterval() {
        return delay;
    }

    public String getAccessibilityLabel() {
        return accessibilityLabel;
    }

    public String getId() {
        return properties.get("id", resource.getName());
    }

    @Override
    public LinkedHashMap<String, ? extends ComponentExporter> getExportedItems() {
        LinkedHashMap<String, ComponentExporter> models = new LinkedHashMap<>();
        for (Resource child : slingModelFilter.filterChildResources(resource.getChildren())) {
            ComponentExporter model = modelFactory.getModelFromWrappedRequest(request, child, ComponentExporter.class);
            if (model != null) {
                models.put(child.getName(), model);
            }
        }
        return models;
    }

    @Override
    public final String[] getExportedItemsOrder() {
        if (exportedItemsOrder == null) {
            this.exportedItemsOrder = this.getExportedItems().keySet().toArray(new String[0]);
        }
        return exportedItemsOrder.clone();
    }

    @Override
    public String getExportedType() {
        return resource.getResourceType();
    }

    /**
     * Get the list of items in the container.
     *
     * @return The list of items in the container.
     */
    protected List<ListItem> readItems() {
        if (items == null) {
            items = getItems();
        }
        return items;
    }

    /**
     * Get items as ListItem objects.
     */
    public List<ListItem> getItems() {
        if (items == null) {
            ComponentManager componentManager = resource.getResourceResolver().adaptTo(ComponentManager.class);
            if (componentManager != null) {
                items = StreamSupport.stream(resource.getChildren().spliterator(), false)
                    .filter(Objects::nonNull)
                    .map(child -> new CarouselItem(child, getId()))
                    .collect(Collectors.toList());
            } else {
                items = Collections.emptyList();
            }
        }
        return items;
    }

    /**
     * Simple ListItem implementation for carousel items.
     */
    private static class CarouselItem implements ListItem {
        private final Resource resource;
        private final String parentId;

        public CarouselItem(Resource resource, String parentId) {
            this.resource = resource;
            this.parentId = parentId;
        }

        @Override
        public String getTitle() {
            ValueMap properties = resource.getValueMap();
            return properties.get("jcr:title", resource.getName());
        }

        @Override
        public String getName() {
            return resource.getName();
        }

        @Override
        public String getDescription() {
            ValueMap properties = resource.getValueMap();
            return properties.get("jcr:description", String.class);
        }

        @Override
        public String getPath() {
            return resource.getPath();
        }

        @Override
        public String getId() {
            return parentId != null ? parentId + "-" + getName() : getName();
        }
    }
}
