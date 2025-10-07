// App.js
import { useState } from 'react';
import { ActivityIndicator, Alert, FlatList, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { addComment, createPost, getMembersByYear, getPosts, login } from './src/api';

export default function App() {
  const [screen, setScreen] = useState('Login'); 
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // Members
  const [year, setYear] = useState('2565');
  const [members, setMembers] = useState([]);
  const [membersLoading, setMembersLoading] = useState(false);

  // Feed
  const [posts, setPosts] = useState([]);
  const [postText, setPostText] = useState('');
  const [postsLoading, setPostsLoading] = useState(false);

  // Comments
  const [currentPost, setCurrentPost] = useState(null);
  const [commentText, setCommentText] = useState('');
  const [commentsLoading, setCommentsLoading] = useState(false);

  // Login
  const handleLogin = async () => {
  if (!email.includes('@')) return Alert.alert('กรุณากรอกอีเมลถูกต้อง');
  if (!password) return Alert.alert('กรุณากรอก password');
  setLoading(true);
  try {
    const token = await login(email, password);
console.log('🎯 Logged in token:', token);
    Alert.alert('Login Success');
    setScreen('Feed');
  } catch (e) {
    Alert.alert('Login failed', e.message);
  }
  setLoading(false);
};


  //Members 
  const fetchMembers = async () => {
    setMembersLoading(true);
    try {
      const data = await getMembersByYear(year);
      setMembers(data);
    } catch (e) {
      Alert.alert('Error', e.message);
      setMembers([]);
    }
    setMembersLoading(false);
  };

  //Feed
  const fetchPosts = async () => {
  setPostsLoading(true);
  try {
    const token = TOKEN; // หรือเก็บใน state หลัง login
    const data = await getPosts(token);
    setPosts(data.reverse());
  } catch (e) {
    Alert.alert('Error', e.message);
    setPosts([]);
  }
  setPostsLoading(false);
};

  const handleCreatePost = async () => {
  if (!postText.trim()) return Alert.alert('กรุณาเขียนข้อความก่อนโพสต์');

  setPostsLoading(true);
  try {
    const newPost = await createPost({ text: postText.trim() });
    console.log('✅ โพสต์ใหม่:', newPost);

    // แทรกโพสต์ใหม่ขึ้นบนสุด
    setPosts(prev => [newPost, ...prev]);
    setPostText('');

    Alert.alert('สำเร็จ', 'โพสต์ถูกเผยแพร่แล้ว');
  } catch (e) {
    console.error('❌ Post error:', e);
    Alert.alert('เกิดข้อผิดพลาด', e.message);
  } finally {
    setPostsLoading(false);
  }
};


  //Comments
  const openComments = (post) => {
    setCurrentPost(post);
    setScreen('Comments');
  };

  const handleAddComment = async () => {
    if (!commentText.trim()) return;
    setCommentsLoading(true);
    try {
      await addComment(currentPost._id, commentText);
      setCommentText('');
      const data = await getPosts();
      const updatedPost = data.find(p => p._id === currentPost._id);
      setCurrentPost(updatedPost);
    } catch (e) {
      Alert.alert('Error', e.message);
    }
    setCommentsLoading(false);
  };

  //UI
  if (screen === 'Login') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.title}>KKU Classroom App</Text>
          <TextInput value={email} onChangeText={setEmail} placeholder="Email" style={styles.input} keyboardType="email-address" autoCapitalize="none"/>
          <TextInput value={password} onChangeText={setPassword} placeholder="Password" style={styles.input} secureTextEntry/>
          <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff"/> : <Text style={styles.buttonText}>ล็อกอิน</Text>}
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (screen === 'Members') {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>สมาชิกปี {year}</Text>
        <TextInput
          value={year}
          onChangeText={setYear}
          placeholder="ปีการศึกษา"
          style={styles.input}
          keyboardType="numeric"
        />

        <TouchableOpacity style={styles.button} onPress={fetchMembers}>
          <Text style={styles.buttonText}>ดึงข้อมูลสมาชิก</Text>
        </TouchableOpacity>

        {membersLoading ? (
          <ActivityIndicator style={{ marginTop: 12 }} />
        ) : (
          <>
            {members.length > 0 && (
              <Text style={{ marginTop: 8, marginBottom: 8, color: '#555' }}>
                พบสมาชิกทั้งหมด {members.length} คน
              </Text>
            )}

            <FlatList
              data={members}
              keyExtractor={(item, idx) => item._id || String(idx)}
              renderItem={({ item }) => (
                <View style={styles.memberRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: '600' }}>
                      {item.firstname} {item.lastname}
                    </Text>
                    <Text style={{ color: '#666' }}>
                      รหัสนักศึกษา: {item.education?.studentId || '-'}
                    </Text>
                    <Text style={{ color: '#888' }}>
                      สาขา: {item.education?.major || 'ไม่ระบุ'}
                    </Text>
                  </View>
                </View>
              )}
              ListEmptyComponent={() => (
                <Text style={{ marginTop: 12 }}>ไม่พบสมาชิก</Text>
              )}
            />
          </>
        )}

        <TouchableOpacity
          style={[styles.button, { marginTop: 16, backgroundColor: '#aaa' }]}
          onPress={() => setScreen('Feed')}
        >
          <Text style={styles.buttonText}>กลับไปหน้าหลัก</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

  if (screen === 'Comments') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.title}>คอมเม้นท์โพสต์</Text>
          <Text style={{marginVertical:8}}>{currentPost?.text}</Text>

          {commentsLoading ? <ActivityIndicator/> :
            <FlatList
              data={currentPost?.comments || []}
              keyExtractor={item => item._id}
              renderItem={({item}) => (
                <View style={styles.commentRow}>
                  <Text style={{fontWeight:'700'}}>{item.author?.name || 'ผู้ใช้'}</Text>
                  <Text>{item.text}</Text>
                </View>
              )}
              ListEmptyComponent={() => <Text style={{marginTop:12}}>ยังไม่มีคอมเม้นท์</Text>}
            />
          }

          <TextInput placeholder="เขียนคอมเม้นท์..." value={commentText} onChangeText={setCommentText} style={styles.input}/>
          <TouchableOpacity style={styles.button} onPress={handleAddComment}>
            <Text style={styles.buttonText}>ส่งคอมเม้นท์</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.button,{marginTop:12}]} onPress={()=>setScreen('Feed')}>
            <Text style={styles.buttonText}>กลับไป Feed</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  //Feed
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>ฟีดข่าวสาธารณะ</Text>

        <KeyboardAvoidingView behavior={Platform.OS==='ios'?'padding':undefined} style={{marginBottom:12}}>
          <TextInput placeholder="เขียนโพสต์..." value={postText} onChangeText={setPostText} style={styles.input} multiline/>
          <TouchableOpacity style={styles.button} onPress={handleCreatePost}>
            <Text style={styles.buttonText}>โพสต์</Text>
          </TouchableOpacity>
        </KeyboardAvoidingView>

        {postsLoading ? <ActivityIndicator/> :
          <FlatList
            data={posts}
            keyExtractor={item => item._id}
            renderItem={({item}) => (
              <TouchableOpacity onPress={()=>openComments(item)}>
                <View style={styles.postCard}>
                  <Text style={{fontWeight:'700'}}>{item.author?.name || 'ผู้ใช้'}</Text>
                  <Text style={{marginTop:6}}>{item.text}</Text>
                  <Text style={{marginTop:4, color:'#666'}}>คอมเม้นท์ {item.comments?.length || 0}</Text>
                </View>
              </TouchableOpacity>
            )}
            ListEmptyComponent={() => <Text style={{marginTop:12}}>ยังไม่มีโพสต์</Text>}
          />
        }

        <TouchableOpacity style={[styles.button,{marginTop:16}]} onPress={()=>setScreen('Login')}>
          <Text style={styles.buttonText}>ออกจากระบบ</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.button,{marginTop:8}]} onPress={()=>setScreen('Members')}>
          <Text style={styles.buttonText}>ดูสมาชิก</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

//Styles
const styles = StyleSheet.create({
  container: { flex:1, backgroundColor:'#f2f4f8', justifyContent:'center', alignItems:'center' },
  card: { width:'95%', maxWidth:600, backgroundColor:'#fff', padding:16, borderRadius:12, shadowColor:'#000', shadowOpacity:0.05, shadowRadius:10, elevation:3 },
  title: { fontSize:20, fontWeight:'800', marginBottom:12 },
  input: { backgroundColor:'#f7f8fa', padding:12, borderRadius:8, marginTop:8, minHeight:44 },
  button: { backgroundColor:'#2b8aef', padding:12, borderRadius:8, marginTop:12, alignItems:'center' },
  buttonText: { color:'#fff', fontWeight:'700' },
  memberRow: { paddingVertical:10, borderBottomWidth:1, borderBottomColor:'#eee', flexDirection:'row', justifyContent:'space-between' },
  postCard: { padding:12, borderRadius:8, borderWidth:1, borderColor:'#eef3ff', marginBottom:12, backgroundColor:'#fff' },
  commentRow: { padding:10, borderBottomWidth:1, borderBottomColor:'#f0f0f0' },
});
