import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { usePermission } from '@/shared/session';
import { AppIcon } from '@/shared/ui';
import { returnList } from '../api';
import { ReturnList } from '../components/ReturnList';
import { useReturnActions } from '../components/useReturnActions';
import {
  PURCHASE_RETURN_CREATE,
  PURCHASE_RETURN_CREATE_WITHOUT_GRN,
  PURCHASE_RETURN_EXPORT_FILE,
  PURCHASE_RETURN_LOCATION,
  returnViewPath,
} from '../constants';
import { defaultFilters } from '../request';

export function ReturnListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const access = usePermission(PURCHASE_RETURN_LOCATION);
  const { actionsOf, printSheet } = useReturnActions();

  return (
    <>
      <ReturnList
        text="purchaseReturn"
        api={returnList}
        defaultFilters={defaultFilters()}
        viewPathOf={returnViewPath}
        actionsOf={actionsOf}
        newAction={{
          key: 'new',
          label: t('purchaseReturn.new'),
          icon: <AppIcon name="plus" />,
          variant: 'primary',
          hidden: !access.create,
          menu: [
            {
              key: 'with-grn',
              label: t('purchaseReturn.type_WithRef'),
              description: t('purchaseReturn.withGrnHint'),
              onClick: () => navigate(PURCHASE_RETURN_CREATE),
            },
            {
              key: 'without-grn',
              label: t('purchaseReturn.type_WithoutRef'),
              description: t('purchaseReturn.withoutGrnHint'),
              onClick: () => navigate(PURCHASE_RETURN_CREATE_WITHOUT_GRN),
            },
          ],
        }}
        exportFile={PURCHASE_RETURN_EXPORT_FILE}
      />
      {printSheet}
    </>
  );
}
