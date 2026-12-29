import { useState } from 'react';
import { View } from 'react-native';
import Dividas from './DividasScreen';
import Metas from './MetasScreen';
import { Chips } from '../components/ui';
import { s } from '../styles/theme';

export default function CarteiraScreen() {
  const [tab, setTab] = useState('Dívidas');
  return (
    <View style={s.screen}>
      <View style={{ padding: 16, paddingBottom: 0 }}><Chips options={['Dívidas', 'Metas']} value={tab} onChange={setTab} /></View>
      {tab === 'Dívidas' ? <Dividas /> : <Metas />}
    </View>
  );
}
