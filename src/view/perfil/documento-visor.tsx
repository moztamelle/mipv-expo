import api from '@/api';
import { BASE_URL } from '@/api/setup';
import { ErrorState, Loading } from '@/components/Feedback';
import Screen from '@/components/Screen';
import { useAsync } from '@/hooks/use-async';
import type { ScreenProps } from '@/types/navigation';
import React, { useState } from 'react';
import { View } from 'react-native';
import { WebView } from 'react-native-webview';

/** Mostra o ficheiro dentro da app: nada fica no histórico do navegador, na cache nem nas transferências do telemóvel. */
export default function DocumentoVisor({ route }: ScreenProps<'DocumentoVisor'>) {
  const { id, nome } = route.params;
  const { data, errorText, reload } = useAsync(() => api.get<{ ver: string }>(`/api/documentos/${id}/ligacao`), [id]);
  const [falhou, setFalhou] = useState(false);
  const uri = data ? `${BASE_URL}${data.ver}` : '';
  const repetir = () => {
    setFalhou(false);
    void reload();
  };
  return (
    <Screen area="servico" title={nome} plain>
      {errorText || falhou ? (
        <ErrorState message={errorText || 'Não foi possível abrir o documento. Verifique a sua ligação.'} onRetry={repetir} />
      ) : !data ? (
        <Loading />
      ) : (
        <WebView
          key={uri}
          source={{ uri }}
          style={{ flex: 1, backgroundColor: '#eef0f7' }}
          incognito
          cacheEnabled={false}
          domStorageEnabled={false}
          allowFileAccess={false}
          setSupportMultipleWindows={false}
          setBuiltInZoomControls
          setDisplayZoomControls={false}
          // Um documento não leva a pessoa para outra página
          onShouldStartLoadWithRequest={(r) => r.url === uri}
          onError={() => setFalhou(true)}
          onHttpError={(e) => {
            if (e.nativeEvent.url === uri) setFalhou(true);
          }}
          startInLoadingState
          renderLoading={() => <View style={{ position: 'absolute', top: 0, left: 0, right: 0 }}><Loading /></View>}
        />
      )}
    </Screen>
  );
}
