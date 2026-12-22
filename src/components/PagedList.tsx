import { calcSize } from '@/utils/normalize';
import type { usePaged } from '@/hooks/use-paged';
import { colors } from '@/constants/theme';
import React, { type ReactElement } from 'react';
import { ActivityIndicator, FlatList, RefreshControl } from 'react-native';
import { Alert, ErrorState, Loading } from './Feedback';
import { useBottomSpace } from './Screen';

interface Props<T extends { id: number }> {
  list: ReturnType<typeof usePaged<T>>;
  render: (item: T) => ReactElement;
  empty: ReactElement;
  header?: ReactElement;
}

/** Lista com actualização ao puxar e mais páginas ao chegar ao fim. */
export default function PagedList<T extends { id: number }>({ list, render, empty, header }: Props<T>) {
  const paddingBottom = useBottomSpace();
  return (
    <FlatList className="flex-1"
      data={list.items}
      keyExtractor={(i) => String(i.id)}
      renderItem={({ item }) => render(item)}
      ListHeaderComponent={header}
      ListHeaderComponentStyle={header ? { marginBottom: calcSize(2, 'h') } : undefined}
      ListEmptyComponent={list.loading ? <Loading /> : list.error ? <ErrorState message={list.error} onRetry={() => void list.reload()} /> : empty}
      ListFooterComponent={
        !list.items.length ? null : list.loading ? <ActivityIndicator color={colors.primary} /> : list.error ? <Alert>{list.error}</Alert> : null
      }
      contentContainerStyle={{ padding: calcSize(16, 'w'), paddingTop: calcSize(20, 'h'), paddingBottom, gap: calcSize(12, 'h') }}
      keyboardShouldPersistTaps="handled"
      onEndReached={list.more}
      onEndReachedThreshold={0.4}
      refreshControl={<RefreshControl refreshing={list.loading && list.items.length > 0} onRefresh={() => void list.reload()} tintColor={colors.primary} colors={[colors.primary]} />}
    />
  );
}
