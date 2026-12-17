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
import './Carousel.css';

// CarouselModel exports `autoplay` as a boolean; older content may hold the string 'true'.
const isAutoplayOn = (props) => props.autoplay === true || props.autoplay === 'true';

class Carousel extends Container {
    constructor(props) {
        super(props);
        // Merge, don't replace: the SDK Container keeps `componentMapping` in this.state,
        // and childComponents needs it to resolve each child's React component.
        this.state = {
            ...this.state,
            activeIndex: 0,
            paused: false // the visitor's choice; autoplay itself stays a prop
        };
        this.intervalId = null;
    }

    componentDidMount() {
        super.componentDidMount && super.componentDidMount();
        this.autoPlay();
    }

    componentWillUnmount() {
        this.clearAutoPlay();
        super.componentWillUnmount && super.componentWillUnmount();
    }

    componentDidUpdate(prevProps) {
        super.componentDidUpdate && super.componentDidUpdate(prevProps);
        // Restart autoplay if props changed
        if (prevProps.autoplay !== this.props.autoplay || 
            prevProps.interval !== this.props.interval ||
            prevProps.cqItemsOrder !== this.props.cqItemsOrder) {
            this.clearAutoPlay();
            if (isAutoplayOn(this.props) && !this.props.isInEditor && this.props.cqItemsOrder && this.props.cqItemsOrder.length > 1) {
                this.autoPlay();
            }
        }
    }

    isPlaying = () => isAutoplayOn(this.props) && !this.props.isInEditor && !this.state.paused;

    autoPlay = () => {
        if (!this.isPlaying() || !this.props.cqItemsOrder || this.props.cqItemsOrder.length <= 1) {
            return;
        }
        const interval = parseInt(this.props.interval) || 5000;
        this.intervalId = setInterval(this.autoPlayTick, interval);
    }

    autoPlayTick = () => {
        if (!this.isPlaying() || !this.props.cqItemsOrder || this.props.cqItemsOrder.length <= 1) {
            return;
        }
        this.nextSlide();
    }

    clearAutoPlay = () => {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
    }

    toggleAutoPlay = (toggle) => {
        this.clearAutoPlay();
        // Start only after React has applied paused: false.
        this.setState({ paused: !toggle }, () => toggle && this.autoPlay());
    }

    nextSlide = () => {
        const { cqItemsOrder } = this.props;
        if (!cqItemsOrder || cqItemsOrder.length === 0) return;
        
        const activeIndex = this.getActiveIndex();
        if (activeIndex === (cqItemsOrder.length - 1)) {
            this.setSlide(0);
        } else {
            this.setSlide(activeIndex + 1);
        }
    }

    prevSlide = () => {
        const { cqItemsOrder } = this.props;
        if (!cqItemsOrder || cqItemsOrder.length === 0) return;
        
        const activeIndex = this.getActiveIndex();
        if (activeIndex === 0) {
            this.setSlide(cqItemsOrder.length - 1);
        } else {
            this.setSlide(activeIndex - 1);
        }
    }

    getActiveIndex = () => {
        return this.state.activeIndex;
    }

    setSlide = (index) => {
        this.setState({ activeIndex: index });
    }

    handleIndicatorClick = (index) => {
        if (this.state.activeIndex !== index) {
            this.setState({ activeIndex: index });
        }
    }

    renderCarouselIndicators = () => {
        const { cqItemsOrder } = this.props;
        const { activeIndex } = this.state;

        if (!cqItemsOrder || cqItemsOrder.length <= 1) {
            return null;
        }

        return (
            <ol 
                className="cmp-carousel__indicators"
                role="tablist"
                aria-label="Choose a slide to display"
            >
                {cqItemsOrder.map((key, index) => {
                    const cssClass = (index === activeIndex) ? 
                        `cmp-carousel__indicator cmp-carousel__indicator--active` : 
                        `cmp-carousel__indicator`;
                    
                    return (
                        <li
                            key={'item-' + index}
                            onClick={() => this.handleIndicatorClick(index)}
                            className={cssClass}
                            role="tab"
                            aria-label={`Slide ${index + 1}`}
                        >
                            {index + 1}
                        </li>
                    );
                })}
            </ol>
        );
    }

    renderCarouselActions = () => {
        const { cqItemsOrder } = this.props;

        if (!cqItemsOrder || cqItemsOrder.length <= 1) {
            return null;
        }

        return (
            <div className="cmp-carousel__actions">
                <button 
                    onClick={this.prevSlide}
                    className="cmp-carousel__action cmp-carousel__action--previous"
                    type="button"
                    aria-label="Previous slide"
                >
                    <span className="cmp-carousel__action-icon" aria-hidden="true"></span>
                    <span className="cmp-carousel__action-text">Previous</span>
                </button>
                <button 
                    onClick={this.nextSlide}
                    className="cmp-carousel__action cmp-carousel__action--next"
                    type="button"
                    aria-label="Next slide"
                >
                    <span className="cmp-carousel__action-icon" aria-hidden="true"></span>
                    <span className="cmp-carousel__action-text">Next</span>
                </button>
                {isAutoplayOn(this.props) && (
                    <>
                        <button 
                            className={`cmp-carousel__action cmp-carousel__action--pause ${this.state.paused ? 'cmp-carousel__action--disabled' : ''}`}
                            type="button"
                            aria-label="Pause"
                            onClick={() => this.toggleAutoPlay(false)}
                        >
                            <span className="cmp-carousel__action-icon" aria-hidden="true"></span>
                            <span className="cmp-carousel__action-text">Pause</span>
                        </button>
                        <button 
                            className={`cmp-carousel__action cmp-carousel__action--play ${!this.state.paused ? 'cmp-carousel__action--disabled' : ''}`}
                            type="button"
                            aria-label="Play"
                            onClick={() => this.toggleAutoPlay(true)}
                        >
                            <span className="cmp-carousel__action-icon" aria-hidden="true"></span>
                            <span className="cmp-carousel__action-text">Play</span>
                        </button>
                    </>
                )}
            </div>
        );
    }

    handleOnMouseEnter = () => {
        if (isAutoplayOn(this.props)) {
            this.clearAutoPlay();
        }
    }

    handleOnMouseLeave = () => {
        if (isAutoplayOn(this.props)) {
            this.autoPlay();
        }
    }

    render() {
        const isEmpty = !this.props.cqItemsOrder || this.props.cqItemsOrder.length === 0;
        
        return (
            <div 
                className="cmp-carousel"
                role="group"
                data-panelcontainer="carousel"
                aria-label="Carousel"
                aria-roledescription="carousel"
            >
                {!isEmpty && this.renderCarousel()}
                {this.placeholderComponent}
            </div>
        );
    }

    renderSlides = () => {
        const { activeIndex } = this.state;
        const isInEditor = this.props.isInEditor;
        // childComponents comes from the SDK Container: one editable React element per
        // entry in :itemsOrder. In the editor every slide stays in the DOM so authors can
        // select and edit each one; outside the editor only the active slide is shown.
        return this.childComponents.map((child, index) => {
            const isActive = index === activeIndex;
            return (
                <div
                    key={'slide-' + index}
                    className={`cmp-carousel__item${isActive ? ' cmp-carousel__item--active' : ''}${isInEditor ? ' is-in-editor' : ''}`}
                    role="tabpanel"
                    aria-roledescription="slide"
                    aria-label={`Slide ${index + 1} of ${this.childComponents.length}`}
                    hidden={!isInEditor && !isActive}
                >
                    {child}
                </div>
            );
        });
    }

    renderCarousel = () => {
        return (
            <div
                className="cmp-carousel__content"
                onMouseEnter={this.handleOnMouseEnter}
                onMouseLeave={this.handleOnMouseLeave}
            >
                {this.renderSlides()}
                {this.renderCarouselActions()}
                {this.renderCarouselIndicators()}
            </div>
        );
    }
}

export default withComponentMappingContext(Carousel);
]]#