import { App, Form } from 'antd';
import { useTranslation } from 'react-i18next';
import { filesOf } from '@/kits/attachments';
import { messageOf } from '@/kits/master-data';
import { ProfileForm } from '@/modules/system-setup/supplier-profile/components/ProfileForm';
import { itemAttachments, useSaveItem, useSaveItemImage } from '../api';
import { ITEM_CREATE, ITEM_PROFILE_LOCATION, itemEditPath } from '../constants';
import { managerCode, NEW_ITEM, toItemCopy, toItemValues } from '../request';
import type { ItemDto, ItemFormValues } from '../types';
import { ItemBasicFields } from './ItemBasicFields';
import { ItemClassFields } from './ItemClassFields';
import { ItemPriceFields } from './ItemPriceFields';
import { ItemSalesFields, ItemVatFields } from './ItemSalesFields';
import { ItemUnitFields } from './ItemUnitFields';
import { ManagedNotice } from './ManagedNotice';

export function ItemForm({ row, copyOf }: { row?: ItemDto; copyOf?: ItemDto }) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const [form] = Form.useForm<ItemFormValues>();
  const save = useSaveItem();
  const saveImage = useSaveItemImage();
  const code = managerCode(row);
  const fields = {
    row,
    saved: row ?? copyOf,
    locked: code && t('itemProfile.managedBy', { code }),
  };

  const onSave = async (values: ItemFormValues) => {
    const { ItemId, ItemName, ItemCode } = await save.mutateAsync({ row, values });
    const file = filesOf(values.image).at(-1);
    if (file || (row?.ImageSource && !values.image.length)) {
      try {
        await saveImage.mutateAsync({ itemId: ItemId, file });
      } catch (error) {
        const reason = messageOf(error, t('master.failed'));
        void message.error(t('itemProfile.imageFailed', { reason }));
      }
    }
    return { id: ItemId, name: `${ItemName} · ${ItemCode}` };
  };

  return (
    <ProfileForm<ItemFormValues>
      form={form}
      initialValues={row ? toItemValues(row) : copyOf ? toItemCopy(copyOf) : NEW_ITEM}
      title={row ? t('party.editTitle', { name: row.ItemName }) : t('itemProfile.createTitle')}
      location={ITEM_PROFILE_LOCATION}
      createPath={ITEM_CREATE}
      editPath={itemEditPath}
      id={row?.ItemId}
      saving={save.isPending || saveImage.isPending}
      onSave={onSave}
      attachments={itemAttachments}
      attachmentsHint={t('itemProfile.attachmentsText')}
      sections={[
        ...(row && code ? [{ key: 'managed', content: <ManagedNotice row={row} /> }] : []),
        { key: 'basic', content: <ItemBasicFields {...fields} /> },
        { key: 'class', content: <ItemClassFields {...fields} /> },
        { key: 'price', content: <ItemPriceFields {...fields} /> },
        { key: 'unit', content: <ItemUnitFields {...fields} /> },
        { key: 'vat', content: <ItemVatFields {...fields} /> },
        { key: 'sales', content: <ItemSalesFields {...fields} /> },
      ]}
    />
  );
}
