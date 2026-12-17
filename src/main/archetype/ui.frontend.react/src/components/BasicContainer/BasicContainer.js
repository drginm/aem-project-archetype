#[[/*~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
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

import React from 'react';
import { 
    Container,
    withComponentMappingContext
} from '@adobe/aem-react-editable-components';
import './BasicContainer.css';

class BasicContainer extends Container {
    render() {
        const isEmpty = !this.props.cqItemsOrder || this.props.cqItemsOrder.length === 0;
        const { extraTitle, description, cssClass } = this.props;
        
        // Combine container props with custom CSS class
        const containerProps = { ...this.containerProps };
        if (cssClass) {
            containerProps.className = containerProps.className ? 
                `${containerProps.className} ${cssClass}` : cssClass;
        }
        
        return (
            <div {...containerProps} className={`cmp-basiccontainer ${containerProps.className || ''}`}>
                {/* Render extra title if provided */}
                {extraTitle && (
                    <h2 className="cmp-basiccontainer__title">
                        {extraTitle}
                    </h2>
                )}
                
                {/* Render description if provided */}
                {description && (
                    <p className="cmp-basiccontainer__description">
                        {description}
                    </p>
                )}
                
                {/* Render child components */}
                {!isEmpty && this.childComponents}
                
                {/* Render placeholder for authoring */}
                {this.placeholderComponent}
            </div>
        );
    }
}

export default withComponentMappingContext(BasicContainer);
]]#