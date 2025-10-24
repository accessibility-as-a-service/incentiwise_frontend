import React, { useState } from 'react';
import Card from '@components/Card/Card';
import { Accordion, Select, Switch } from '@contentful/f36-components';
import styles from './Notifications.module.scss';

const Notifications = () => {
    const [accordionState, setAccordionState] = useState<{ [key: string]: boolean }>({
        reminders: true,
    });

    const handleExpand = (itemIndex: string) => () => {
        setAccordionState((state) => ({ ...state, [itemIndex]: true }));
    };

    const handleCollapse = (itemIndex: string) => () => {
        setAccordionState((state) => ({ ...state, [itemIndex]: false }));
    };

    return (
        <Card id={'notifications'} className={styles.root}>
            <Card className={styles.rootItem}>
                <Switch className={styles.rootSwitch}>Enable Priority Notifications</Switch>
                <div className={styles.rootItemRight}>
                    <p>High Priority Notifications</p>
                    <Select>
                        <Select.Option value="common">Reminders, Alerts</Select.Option>
                    </Select>
                    <span>Choose notifications you want to receive on a priority basis.</span>
                </div>
            </Card>
            <Accordion className={styles.rootAccord}>
                <Accordion.Item
                    isExpanded={accordionState?.['reminders'] ?? false}
                    onExpand={handleExpand('reminders')}
                    onCollapse={handleCollapse('reminders')}
                    className={styles.rootAccordItem}
                    title={<h4>Reminders</h4>}
                >
                    <div className={styles.rootAccordItemBody}>
                        <div className={styles.rootAccordItemBodyEl}>
                            <Switch className={styles.rootSwitch}>
                                Alert for Budget Request Going Overdue
                            </Switch>
                            <span className={styles.rootAccordItemBodyElInfo}>
                                Notifies you if a budget request is overdue and needs immediate
                                approval.
                            </span>
                        </div>
                        <div className={styles.rootAccordItemBodyEl}>
                            <Switch className={styles.rootSwitch}>Alert for New Bulk Import</Switch>
                            <span className={styles.rootAccordItemBodyElInfo}>
                                Informs you when a bulk import (e.g., employee data) has been
                                successfully completed.
                            </span>
                        </div>
                    </div>
                </Accordion.Item>
                <Accordion.Item
                    isExpanded={accordionState?.['alerts'] ?? false}
                    onExpand={handleExpand('alerts')}
                    onCollapse={handleCollapse('alerts')}
                    className={styles.rootAccordItem}
                    title={<h4>Alerts</h4>}
                >
                    <div className={styles.rootAccordItemBody}>
                        <div className={styles.rootAccordItemBodyEl}>
                            <Switch className={styles.rootSwitch}>
                                Alert for Budget Request Going Overdue
                            </Switch>
                            <span className={styles.rootAccordItemBodyElInfo}>
                                Notifies you if a budget request is overdue and needs immediate
                                approval.
                            </span>
                        </div>
                        <div className={styles.rootAccordItemBodyEl}>
                            <Switch className={styles.rootSwitch}>Alert for New Bulk Import</Switch>
                            <span className={styles.rootAccordItemBodyElInfo}>
                                Informs you when a bulk import (e.g., employee data) has been
                                successfully completed.
                            </span>
                        </div>
                    </div>
                </Accordion.Item>
                <Accordion.Item
                    isExpanded={accordionState?.['confirm'] ?? false}
                    onExpand={handleExpand('confirm')}
                    onCollapse={handleCollapse('confirm')}
                    className={styles.rootAccordItem}
                    title={<h4>Confirmation Notifications</h4>}
                >
                    <div className={styles.rootAccordItemBody}>
                        <div className={styles.rootAccordItemBodyEl}>
                            <Switch className={styles.rootSwitch}>
                                Alert for Budget Request Going Overdue
                            </Switch>
                            <span className={styles.rootAccordItemBodyElInfo}>
                                Notifies you if a budget request is overdue and needs immediate
                                approval.
                            </span>
                        </div>
                        <div className={styles.rootAccordItemBodyEl}>
                            <Switch className={styles.rootSwitch}>Alert for New Bulk Import</Switch>
                            <span className={styles.rootAccordItemBodyElInfo}>
                                Informs you when a bulk import (e.g., employee data) has been
                                successfully completed.
                            </span>
                        </div>
                    </div>
                </Accordion.Item>
                <Accordion.Item
                    isExpanded={accordionState?.['general'] ?? false}
                    onExpand={handleExpand('general')}
                    onCollapse={handleCollapse('general')}
                    className={styles.rootAccordItem}
                    title={<h4>General Notifications</h4>}
                >
                    <div className={styles.rootAccordItemBody}>
                        <div className={styles.rootAccordItemBodyEl}>
                            <Switch className={styles.rootSwitch}>
                                Alert for Budget Request Going Overdue
                            </Switch>
                            <span className={styles.rootAccordItemBodyElInfo}>
                                Notifies you if a budget request is overdue and needs immediate
                                approval.
                            </span>
                        </div>
                        <div className={styles.rootAccordItemBodyEl}>
                            <Switch className={styles.rootSwitch}>Alert for New Bulk Import</Switch>
                            <span className={styles.rootAccordItemBodyElInfo}>
                                Informs you when a bulk import (e.g., employee data) has been
                                successfully completed.
                            </span>
                        </div>
                    </div>
                </Accordion.Item>
            </Accordion>
        </Card>
    );
};

export default Notifications;
