import { useRouter } from 'next/router';
import { translateText, localeFromPath } from '../../../utils/translations';
import * as React from 'react';
import classNames from 'classnames';

import { getComponent } from '../../components-registry';
import { mapStylesToClassNames as mapStyles } from '../../../utils/map-styles-to-class-names';
import SubmitButtonFormControl from './SubmitButtonFormControl';

export default function FormBlock(props) {
    const formRef = React.createRef<HTMLFormElement>();
    const locale = localeFromPath(useRouter().asPath);
    const { fields = [], elementId, submitButton, className, styles = {}, 'data-sb-field-path': fieldPath } = props;

    // The contact form is managed by Zoho Forms and delivers to GrowExpert's mailbox.
    if (elementId === 'contact-form') {
        return (
            <div
                id={elementId}
                className={classNames('sb-component', 'sb-component-block', 'sb-component-form-block', 'w-full', className)}
                data-sb-field-path={fieldPath}
            >
                <iframe
                    title={locale === 'en' ? 'Contact GrowExpert' : 'Επικοινωνία με το GrowExpert'}
                    src="https://forms.zohopublic.eu/infogrowe1/form/SimpleContactUs/formperma/RPi88FImiGQRx0_HWxDcyuZM230XFsFDWlB8ADEfVpg"
                    loading="lazy"
                    referrerPolicy="strict-origin-when-cross-origin"
                    style={{ display: 'block', width: '100%', height: '720px', border: 0 }}
                />
                <p className="mt-2 text-sm">
                    {locale === 'en' ? 'If the form does not load, email ' : 'Αν η φόρμα δεν φορτώσει, στείλτε email στο '}
                    <a href="mailto:info@growexpert.gr" className="underline">info@growexpert.gr</a>.
                    {' '}
                    <a href={locale === 'en' ? '/en/privacy/' : '/privacy/'} className="underline">
                        {locale === 'en' ? 'Privacy policy' : 'Πολιτική απορρήτου'}
                    </a>
                </p>
            </div>
        );
    }

    if (fields.length === 0) {
        return null;
    }

    function handleSubmit(event) {
        event.preventDefault();

        const data = new FormData(formRef.current);
        const value = Object.fromEntries(data.entries());
        alert(`${translateText('Form data:', locale)} ${JSON.stringify(value)}`);
    }

    return (
        <form
            className={classNames(
                'sb-component',
                'sb-component-block',
                'sb-component-form-block',
                className,
                styles?.self?.margin ? mapStyles({ margin: styles?.self?.margin }) : undefined,
                styles?.self?.padding ? mapStyles({ padding: styles?.self?.padding }) : undefined,
                styles?.self?.borderWidth && styles?.self?.borderWidth !== 0 && styles?.self?.borderStyle !== 'none'
                    ? mapStyles({
                          borderWidth: styles?.self?.borderWidth,
                          borderStyle: styles?.self?.borderStyle,
                          borderColor: styles?.self?.borderColor ?? 'border-primary'
                      })
                    : undefined,
                styles?.self?.borderRadius ? mapStyles({ borderRadius: styles?.self?.borderRadius }) : undefined
            )}
            name={elementId}
            id={elementId}
            onSubmit={handleSubmit}
            ref={formRef}
            data-sb-field-path= {fieldPath}
        >
            <div
                className={classNames('w-full', 'flex', 'flex-wrap', 'gap-8', mapStyles({ justifyContent: styles?.self?.justifyContent ?? 'flex-start' }))}
                {...(fieldPath && { 'data-sb-field-path': '.fields' })}
            >
                <input type="hidden" name="form-name" value={elementId} />
                {fields.map((field, index) => {
                    const modelName = field.__metadata.modelName;
                    if (!modelName) {
                        throw new Error(`form field does not have the 'modelName' property`);
                    }
                    const FormControl = getComponent(modelName);
                    if (!FormControl) {
                        throw new Error(`no component matching the form field model name: ${modelName}`);
                    }
                    return <FormControl key={index} {...field} {...(fieldPath && { 'data-sb-field-path': `.${index}` })} />;
                })}
            </div>
            {submitButton && (
                <div className={classNames('mt-8', 'flex', mapStyles({ justifyContent: styles?.self?.justifyContent ?? 'flex-start' }))}>
                    <SubmitButtonFormControl {...submitButton} {...(fieldPath && { 'data-sb-field-path': '.submitButton' })} />
                </div>
            )}
        </form>
    );
}
