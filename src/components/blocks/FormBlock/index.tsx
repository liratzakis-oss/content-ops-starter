import { useRouter } from 'next/router';
import { translateText, localeFromPath } from '../../../utils/translations';
import * as React from 'react';
import classNames from 'classnames';

import { getComponent } from '../../components-registry';
import { mapStylesToClassNames as mapStyles } from '../../../utils/map-styles-to-class-names';
import SubmitButtonFormControl from './SubmitButtonFormControl';

export default function FormBlock(props) {
    const formRef = React.useRef<HTMLFormElement>(null);
    const locale = localeFromPath(useRouter().asPath);
    const [status, setStatus] = React.useState<'idle' | 'sending' | 'success' | 'error'>('idle');
    const { fields = [], elementId, submitButton, className, styles = {}, 'data-sb-field-path': fieldPath } = props;
    if (fields.length === 0) {
        return null;
    }
    async function handleSubmit(event) {
        event.preventDefault();
        if (status === 'sending') return;
        const form = event.currentTarget;
        const data = new FormData(form);
        setStatus('sending');
        try {
            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({
                    name: data.get('name') || '',
                    email: data.get('email') || '',
                    message: data.get('message') || '',
                    company: data.get('company') || ''
                })
            });
            if (!response.ok) throw new Error('send_failed');
            form.reset();
            setStatus('success');
        } catch {
            setStatus('error');
        }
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
            data-sb-field-path={fieldPath}
        >
            <div
                className={classNames('w-full', 'flex', 'flex-wrap', 'gap-8', mapStyles({ justifyContent: styles?.self?.justifyContent ?? 'flex-start' }))}
                {...(fieldPath && { 'data-sb-field-path': '.fields' })}
            >
                <input type="hidden" name="form-name" value={elementId} />
                <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: '1px', height: '1px', opacity: 0 }} />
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
                    <SubmitButtonFormControl
                        {...submitButton}
                        label={translateText(submitButton.label, locale)}
                        {...(fieldPath && { 'data-sb-field-path': '.submitButton' })}
                    />
                </div>
            )}
            <div aria-live="polite" className="mt-4">
                {status === 'sending' && <p>{locale === 'en' ? 'Sending…' : 'Αποστολή…'}</p>}
                {status === 'success' && <p>{locale === 'en' ? 'Your message has been sent. Thank you!' : 'Το μήνυμά σας στάλθηκε. Ευχαριστούμε!'}</p>}
                {status === 'error' && (
                    <p>
                        {locale === 'en' ? 'Sending failed. Please try again or email us at ' : 'Η αποστολή απέτυχε. Δοκιμάστε ξανά ή γράψτε μας στο '}
                        <a href="mailto:info@growexpert.gr" className="underline">info@growexpert.gr</a>.
                    </p>
                )}
            </div>
            {elementId === 'contact-form' && (
                <p className="mt-2 text-sm">
                    {locale === 'en' ? 'If the form does not load, email ' : 'Αν η φόρμα δεν φορτώσει, στείλτε email στο '}
                    <a href="mailto:info@growexpert.gr" className="underline">info@growexpert.gr</a>.{' '}
                    <a href={locale === 'en' ? '/en/privacy/' : '/privacy/'} className="underline">
                        {locale === 'en' ? 'Privacy policy' : 'Πολιτική απορρήτου'}
                    </a>
                </p>
            )}
        </form>
    );
}
