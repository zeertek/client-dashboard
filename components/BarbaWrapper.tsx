
import barba from '@barba/core';
import { FC, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import gsap from 'gsap';

const BarbaWrapper: FC = ({children}) => {
    const wrapperRef = useRef(null);
    const location = useLocation();

    useEffect(() => {
        if (wrapperRef.current) {
            barba.init({
                wrapper: wrapperRef.current,
                prevent: ({ el }) => el.classList.contains('no-barba'),
                transitions: [{
                    name: 'curtain-transition',
                    leave(data) {
                        const tl = gsap.timeline();
                        tl.to('.transition-overlay', {
                            scaleY: 1,
                            transformOrigin: 'top',
                            duration: 0.5
                        });
                        return tl;
                    },
                    enter(data) {
                        const tl = gsap.timeline();
                        tl.to('.transition-overlay', {
                            scaleY: 0,
                            transformOrigin: 'bottom',
                            duration: 0.5,
                            delay: 0.5
                        });
                        // Fade in the new content
                        tl.from(data.next.container, {
                            opacity: 0,
                            duration: 0.5
                        }, "-=0.2");
                        return tl;
                    }
                }]
            })
        }
    }, [])
    return (
        <div ref={wrapperRef} data-barba="wrapper">
            <div data-barba="container" key={location.pathname}>
                {children}
            </div>
        </div>
    )
}

export default BarbaWrapper;
