import React,{useMemo,useState} from 'react';
import {View,Text,TextInput,Pressable,ScrollView,StyleSheet} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import SurfaceCard from '../components/SurfaceCard';
import ScreenHeader from '../components/ScreenHeader';
import {COLORS,RADIUS} from '../theme';
import {translatePtToNeo,translateNeoToPt,formatAnalysis} from '../engine/neoEngine';

export default function TranslatorScreen(){
  const [direction,setDirection]=useState('pt-neo');
  const [input,setInput]=useState('');
  const [register,setRegister]=useState('strict');
  const result=useMemo(()=>direction==='pt-neo'?translatePtToNeo(input,{register}):translateNeoToPt(input,{register}),[direction,input,register]);
  const formatted=useMemo(()=>formatAnalysis(result.analysis,{limit:12}),[result.analysis]);
  const swap=()=>{setInput((direction==='pt-neo'?result.spokenText:result.text)||'');setDirection(x=>x==='pt-neo'?'neo-pt':'pt-neo')};

  return <SafeAreaView edges={['top']} style={styles.safe}>
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      <ScreenHeader title="Tradutor" subtitle="Português e Neo 3.8, sem internet"/>
      <View style={styles.languageRow}>
        <Text style={styles.language}>{direction==='pt-neo'?'Português':'Neo'}</Text>
        <Pressable onPress={swap} style={({pressed})=>[styles.swap,pressed&&styles.pressed]}>
          <MaterialCommunityIcons name="swap-horizontal" size={24} color="#fff"/>
        </Pressable>
        <Text style={[styles.language,{textAlign:'right'}]}>{direction==='pt-neo'?'Neo':'Português'}</Text>
      </View>

      <View style={styles.registerRow}>
        {['strict','fluent','standard','compact'].map(value=><Pressable key={value} accessibilityRole="button" accessibilityState={{selected:register===value}} onPress={()=>setRegister(value)} style={[styles.registerButton,register===value&&styles.registerActive]}>
          <Text style={styles.registerText}>{value==='strict'?'Neo 3.8':value==='fluent'?'Legado 3.7':value==='standard'?'Oral 3.5':'Compacto 3.6'}</Text>
        </Pressable>)}
      </View>
      <Text style={styles.registerHelp}>{register==='strict'?'Bloqueia formas difíceis ou não registradas; não inventa vocabulário.':register==='fluent'?'Formas com menos encontros, repetições e hiatos; a grafia canônica continua disponível.':register==='standard'?'Pronúncia estabelecida; forma canônica disponível.':'Registro compacto experimental.'}</Text>
      <SurfaceCard style={styles.editor}>
        <TextInput
          multiline
          value={input}
          onChangeText={setInput}
          placeholder={direction==='pt-neo'?'Escreva em português…':'Escreva em Neo…'}
          placeholderTextColor={COLORS.muted}
          style={styles.input}
        />
        <View style={styles.editorFoot}>
          <Text style={styles.label}>Entrada</Text>
          {input?<Pressable onPress={()=>setInput('')} style={({pressed})=>[styles.clear,pressed&&styles.pressed]}>
            <MaterialCommunityIcons name="close" size={18} color={COLORS.ink}/>
            <Text style={styles.clearText}>Limpar</Text>
          </Pressable>:null}
        </View>
      </SurfaceCard>

      <SurfaceCard style={[styles.editor,styles.outputCard]} delay={20}>
        <Text selectable style={styles.output}>{(direction==='pt-neo'?result.spokenText:result.text)||(result.approved===false?'Revisão necessária antes de publicar.':'A tradução aparece aqui.')}</Text>
        {result.approved===false?<Text selectable style={styles.canonical}>{result.diagnostics.map(d=>d.source+': '+d.reason).join('\n')}</Text>:null}
        {direction==='pt-neo'&&result.compactChanges?.length>0?<Text selectable style={styles.canonical}>Oral 3.5: {result.standardSpokenText}{'\n'}Economia estimada: {result.compactChanges.reduce((n,x)=>n+x.saved,0)} núcleo(s).</Text>:null}
        {direction==='pt-neo'&&result.spokenText!==result.text?<Text selectable style={styles.canonical}>Forma original: {result.text}</Text>:null}
        <View style={styles.editorFoot}>
          <Text style={styles.label}>{direction==='pt-neo'?'Neo oral':'Saída'}</Text>
          <MaterialCommunityIcons name="content-copy" size={19} color={COLORS.orangeStrong}/>
        </View>
      </SurfaceCard>

      {formatted.items.length?<View style={styles.analysis}>
        <Text style={styles.sectionTitle}>Análise</Text>
        <View style={styles.chips}>
          {formatted.items.map((item,i)=><View key={`${item.surface}-${i}`} style={styles.chip}>
            <Text style={styles.chipNeo}>{item.title}</Text>
            {item.detail?<Text style={styles.chipPt}>{item.detail}</Text>:null}
          </View>)}
        </View>
        {formatted.hiddenCount>0?<Text style={styles.moreAnalysis}>+ {formatted.hiddenCount} itens de análise</Text>:null}
      </View>:null}
    </ScrollView>
  </SafeAreaView>;
}

const styles=StyleSheet.create({
  safe:{flex:1,backgroundColor:COLORS.cream},
  page:{padding:18,paddingBottom:36},
  languageRow:{flexDirection:'row',alignItems:'center',marginBottom:12},
  language:{flex:1,fontSize:17,fontWeight:'800',color:COLORS.ink},
  swap:{width:48,height:48,borderRadius:18,backgroundColor:COLORS.orange,alignItems:'center',justifyContent:'center'},
  pressed:{opacity:.72,transform:[{scale:.97}]},
  registerRow:{flexDirection:'row',gap:8,marginBottom:6},
  registerButton:{flex:1,padding:10,borderRadius:14,borderWidth:1,borderColor:COLORS.line,alignItems:'center'},
  registerActive:{backgroundColor:COLORS.orangeSoft,borderColor:COLORS.orangeStrong},
  registerText:{color:COLORS.ink,fontWeight:'700'},
  registerHelp:{fontSize:12,color:COLORS.muted,marginBottom:12},
  editor:{marginBottom:12,padding:0,overflow:'hidden'},
  input:{minHeight:160,padding:18,fontSize:21,color:COLORS.ink,textAlignVertical:'top'},
  output:{minHeight:130,padding:18,fontSize:21,color:COLORS.ink},
  canonical:{paddingHorizontal:18,paddingBottom:12,color:COLORS.muted,fontSize:14},
  outputCard:{backgroundColor:'#FFFDFC'},
  editorFoot:{borderTopWidth:1,borderTopColor:COLORS.line,paddingHorizontal:16,paddingVertical:12,flexDirection:'row',alignItems:'center',justifyContent:'space-between'},
  label:{fontSize:12,color:COLORS.muted,fontWeight:'700'},
  clear:{flexDirection:'row',gap:6,alignItems:'center',backgroundColor:COLORS.orangeSoft,paddingHorizontal:10,paddingVertical:7,borderRadius:RADIUS.sm},
  clearText:{color:COLORS.ink,fontWeight:'700'},
  analysis:{marginTop:6},
  sectionTitle:{fontSize:17,fontWeight:'800',color:COLORS.ink,marginBottom:10},
  chips:{flexDirection:'row',flexWrap:'wrap',gap:8},
  chip:{backgroundColor:COLORS.orangeSoft,borderRadius:16,paddingHorizontal:12,paddingVertical:10},
  chipNeo:{fontWeight:'800',color:COLORS.ink},
  chipPt:{fontSize:12,color:COLORS.muted,marginTop:3,lineHeight:17},
  moreAnalysis:{fontSize:12,color:COLORS.muted,marginTop:9,fontWeight:'700'},
});
