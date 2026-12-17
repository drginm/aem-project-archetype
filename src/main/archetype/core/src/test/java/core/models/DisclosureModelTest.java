package ${package}.core.models;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;

import org.apache.sling.api.resource.Resource;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import ${package}.core.testcontext.AppAemContext;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import io.wcm.testing.mock.aem.junit5.AemContext;
import io.wcm.testing.mock.aem.junit5.AemContextExtension;

@ExtendWith(AemContextExtension.class)
class DisclosureModelTest {

    private final AemContext context = AppAemContext.newAemContext();

    @Test
    void exportsTitleAndTextOnly() {
        context.create().page("/content/test");
        Resource r = context.create().resource("/content/test/jcr:content/disclosure",
            "sling:resourceType", DisclosureModel.RESOURCE_TYPE,
            "title", "Shipping",
            "text", "Two days");
        context.currentResource(r);
        DisclosureModel model = context.request().adaptTo(DisclosureModel.class);
        assertNotNull(model);

        JsonNode json = new ObjectMapper().valueToTree(model);
        assertEquals("Shipping", json.get("title").asText());
        assertEquals("Two days", json.get("text").asText());
        assertEquals(DisclosureModel.RESOURCE_TYPE, json.get(":type").asText());
        // Open/closed is React state, never exported.
        assertFalse(json.has("open"));
    }
}
