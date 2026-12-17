package ${package}.core.models;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

import org.apache.sling.api.resource.Resource;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import com.adobe.cq.export.json.ComponentExporter;
import ${package}.core.testcontext.AppAemContext;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.day.cq.wcm.api.Page;

import io.wcm.testing.mock.aem.junit5.AemContext;
import io.wcm.testing.mock.aem.junit5.AemContextExtension;

@ExtendWith(AemContextExtension.class)
class ProfileCardModelTest {

    private final AemContext context = AppAemContext.newAemContext();

    private Page page;

    @BeforeEach
    void setUp() {
        page = context.create().page("/content/test");
    }

    private ProfileCardModel adapt(Resource resource) {
        context.currentResource(resource);
        return context.request().adaptTo(ProfileCardModel.class);
    }

    private Resource authored() {
        Resource card = context.create().resource(page, "card",
            "sling:resourceType", ProfileCardModel.RESOURCE_TYPE,
            "name", "Ada",
            "featured", Boolean.TRUE,
            "tags", new String[] {"java", "", "react"});
        Resource facts = context.create().resource(card.getPath() + "/facts");
        context.create().resource(facts.getPath() + "/item0", "label", "Role", "value", "Engineer");
        context.create().resource(facts.getPath() + "/item1", "label", "City", "value", "Lima");
        return card;
    }

    @Test
    void exportsTypedValuesInAuthorOrder() {
        ProfileCardModel model = adapt(authored());
        assertNotNull(model);
        assertEquals("Ada", model.getName());
        assertTrue(model.isFeatured());
        assertEquals(Arrays.asList("java", "react"), model.getTags());
        List<String> labels = model.getFacts().stream()
            .map(ProfileCardModel.Fact::getLabel).collect(Collectors.toList());
        assertEquals(Arrays.asList("Role", "City"), labels);
        assertEquals(ProfileCardModel.RESOURCE_TYPE, model.getExportedType());
    }

    @Test
    void jsonHasRealTypes() throws Exception {
        ComponentExporter exporter = adapt(authored());
        JsonNode json = new ObjectMapper().valueToTree(exporter);
        assertTrue(json.get("name").isTextual());
        assertTrue(json.get("featured").isBoolean());
        assertTrue(json.get("tags").isArray());
        assertTrue(json.get("facts").isArray());
        assertTrue(json.get("facts").get(0).isObject());
        assertEquals("Engineer", json.get("facts").get(0).get("value").asText());
        // No node-name id: item0..N are positions (see dialogReorderRewritesItemsByPosition).
        assertFalse(json.get("facts").get(0).has("id"));
    }

    @Test
    void dialogReorderRewritesItemsByPosition() throws Exception {
        Resource card = authored();
        assertEquals("Role", card.getChild("facts/item0").getValueMap().get("label", String.class));
        // What the dialog posts after a drag (measured on the SDK): ./facts@Delete,
        // then item0..N again, in the new order.
        context.resourceResolver().delete(card.getChild("facts"));
        Resource facts = context.create().resource(card.getPath() + "/facts");
        context.create().resource(facts.getPath() + "/item0", "label", "City", "value", "Lima");
        context.create().resource(facts.getPath() + "/item1", "label", "Role", "value", "Engineer");
        ProfileCardModel model = adapt(card);
        assertEquals(Arrays.asList(
            new ProfileCardModel.Fact("City", "Lima"), new ProfileCardModel.Fact("Role", "Engineer")),
            model.getFacts());
        // item0 now holds another item: a node name is a position, so it can't be a React key.
        assertEquals("City", card.getChild("facts/item0").getValueMap().get("label", String.class));
    }

    @Test
    void stringTrueInJcrStillExportsBoolean() {
        Resource card = context.create().resource(page, "legacy",
            "sling:resourceType", ProfileCardModel.RESOURCE_TYPE,
            "featured", "true",
            "tags", "single");
        ProfileCardModel model = adapt(card);
        assertTrue(model.isFeatured());
        assertEquals(Arrays.asList("single"), model.getTags());
    }

    @Test
    void emptyComponentGivesEmptyLists() {
        Resource card = context.create().resource(page, "empty",
            "sling:resourceType", ProfileCardModel.RESOURCE_TYPE);
        ProfileCardModel model = adapt(card);
        assertNull(model.getName());
        assertFalse(model.isFeatured());
        assertTrue(model.getTags().isEmpty());
        assertTrue(model.getFacts().isEmpty());
    }
}
